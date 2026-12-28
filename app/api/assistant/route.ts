import { NextResponse } from "next/server";
import { getListings } from "@/lib/db";
import type { BudgetTierId, TimePeriodId } from "@/lib/time-discovery";

interface AssistantContext {
  pathname?: string;
  category?: string;
  lgu?: string;
  locationName?: string;
  latitude?: number | null;
  longitude?: number | null;
  budget?: string;
  time?: string;
}

/**
 * Location-aware, grounded AI Discovery Assistant endpoint.
 * Strictly uses ONLY verified or clearly labeled listings returned by lib/db.ts.
 * Never fabricates businesses, prices, schedules, availability, or booking links.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      context?: AssistantContext;
    };
    const message = (body.message ?? "").trim();
    const context = body.context;

    if (!message) {
      return NextResponse.json(
        { ok: false, reply: "Please tell me what you'd like to explore in Cebu." },
        { status: 400 }
      );
    }

    const { listings, source } = await getListings({
      categorySlug: context?.category || undefined,
      lguSlug: context?.lgu || undefined,
      budgetTier: (context?.budget as BudgetTierId) || undefined,
      timePeriod: (context?.time as TimePeriodId) || undefined,
    });

    const queryLower = message.toLowerCase();
    const matched = listings.filter((item) => {
      const hay =
        `${item.title} ${item.category} ${item.locationLabel} ${item.summary} ${item.timePeriods.join(" ")}`.toLowerCase();
      const tokens = queryLower.split(/\s+/).filter((t) => t.length > 2);
      return tokens.some((token) => hay.includes(token));
    });

    const candidates = matched.length > 0 ? matched : listings;
    const areaLabel = context?.locationName || "Cebu";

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
                  "You are SulitSpot AI, a friendly Cebu local discovery guide. ONLY recommend places from the provided JSON list. Never invent businesses, prices, schedules, or booking links. Clearly mention when a listing is a sample preview. Keep replies short and practical.",
              },
              {
                role: "user",
                content: `Location context: ${areaLabel}\nFilters: category=${context?.category ?? "any"}, budget=${context?.budget ?? "any"}, time=${context?.time ?? "any"}\nUser message: ${message}\n\nAvailable listings:\n${contextJson}`,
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
        // Fall through to grounded local matcher
      }
    }

    const reply =
      candidates.length > 0
        ? `Here are places you might enjoy around ${areaLabel} based on your current preferences. Tap "Show on Map" on any card to view its location.`
        : `I didn't find any listings matching those exact filters around ${areaLabel} yet. Try clearing a filter or choosing another Cebu city or town.`;

    return NextResponse.json({
      ok: true,
      mode: "grounded-local",
      source,
      reply,
      recommendations: candidates.slice(0, 3),
    });
  } catch {
    return NextResponse.json(
      { ok: false, reply: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
