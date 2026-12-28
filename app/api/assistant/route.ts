import { NextResponse } from "next/server";
import { getListings } from "@/lib/db";

/**
 * Grounded AI Discovery Assistant endpoint.
 * Strictly uses ONLY verified or clearly labeled listings returned by lib/db.ts.
 * Never fabricates businesses, prices, schedules, availability, or booking links.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      context?: { pathname?: string; category?: string; lgu?: string; time?: string };
    };
    const message = (body.message ?? "").trim();
    const context = body.context;

    if (!message) {
      return NextResponse.json(
        { ok: false, reply: "Please type a question about Cebu places or activities." },
        { status: 400 }
      );
    }

    const { listings, source } = await getListings({
      categorySlug: context?.category || undefined,
      lguSlug: context?.lgu || undefined,
    });
    const queryLower = message.toLowerCase();

    // Find matching platform listings
    const matched = listings.filter((item) => {
      const hay =
        `${item.title} ${item.category} ${item.locationLabel} ${item.summary} ${item.timePeriods.join(" ")}`.toLowerCase();
      const tokens = queryLower.split(/\s+/).filter((t) => t.length > 2);
      return tokens.some((token) => hay.includes(token));
    });

    const candidates = matched.length > 0 ? matched : listings;

    // If OPENAI_API_KEY is configured in environment/secrets, generate a grounded response
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const contextJson = JSON.stringify(
          candidates.map((c) => ({
            title: c.title,
            slug: c.slug,
            category: c.category,
            location: c.locationLabel,
            priceNote: c.priceNote,
            verification: c.verificationLabel,
            summary: c.summary,
          }))
        );

        const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            temperature: 0.2,
            messages: [
              {
                role: "system",
                content:
                  "You are the SulitSpot PH Cebu Discovery Assistant. ONLY recommend places from the provided JSON list. Never invent businesses, prices, schedules, or booking links. Clearly note if a listing is a sample preview. Keep answers concise, warm, and helpful for Filipino consumers.",
              },
              {
                role: "user",
                content: `User question: ${message}\n\nAvailable platform listings:\n${contextJson}`,
              },
            ],
          }),
        });

        if (aiRes.ok) {
          const data = (await aiRes.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const reply = data.choices?.[0]?.message?.content?.trim();
          if (reply) {
            return NextResponse.json({
              ok: true,
              mode: "openai",
              source,
              reply,
              recommendations: candidates.slice(0, 3),
            });
          }
        }
      } catch {
        // Fall through to local grounded matcher
      }
    }

    // Zero-cost local grounded response using only platform records
    const intro =
      matched.length > 0
        ? `Here ${matched.length === 1 ? "is a match" : "are matches"} from SulitSpot PH for "${message}":`
        : `I didn't find an exact match for "${message}" yet, so here are our current Cebu previews you can explore:`;

    const suffix =
      source === "sample-fallback"
        ? " (Note: These are clearly labeled sample previews until live verified Cebu records are loaded in Cloudflare D1.)"
        : "";

    return NextResponse.json({
      ok: true,
      mode: "grounded-local",
      source,
      reply: `${intro}${suffix}`,
      recommendations: candidates.slice(0, 3),
    });
  } catch {
    return NextResponse.json(
      { ok: false, reply: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
