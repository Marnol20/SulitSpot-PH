import { NextResponse } from "next/server";
import { getListingBySlug, getListings } from "@/lib/db";
import {
  buildGroundedReply,
  detectUserIntent,
  rankRecommendations,
  SULITSPOT_CORE_INSTRUCTIONS,
  SULITSPOT_WEBSITE_KNOWLEDGE,
  type AssistantContext,
  type ConversationTurn,
} from "@/lib/ai-core";
import type { BudgetTierId, TimePeriodId } from "@/lib/time-discovery";

/**
 * SulitSpot PH AI Core Intelligence Endpoint.
 * Grounded strictly in real Cloudflare D1 listings and transportation routes.
 * Supports multi-turn conversation memory, website help, price comparisons,
 * time-based discovery, and "How to Get There" directions.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      message?: string;
      context?: AssistantContext;
      history?: ConversationTurn[];
    };

    const message = (body.message ?? "").trim();
    const context = body.context;
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json(
        { ok: false, reply: "Please tell me what you'd like to explore in Cebu." },
        { status: 400 }
      );
    }

    const intent = detectUserIntent(message, history);
    const effectiveCategory = intent.categorySlug || context?.category || undefined;
    const effectiveLgu = intent.lguSlug || context?.lgu || undefined;
    const effectiveTime = (intent.timePeriod || context?.time || undefined) as
      | TimePeriodId
      | undefined;

    const { listings, source } = await getListings({
      categorySlug: effectiveCategory,
      lguSlug: effectiveLgu,
      budgetTier: (context?.budget as BudgetTierId) || undefined,
      timePeriod: effectiveTime,
    });

    // If strict filters returned 0 results, widen to all published listings so ranking can still help
    const pool =
      listings.length > 0 ? listings : (await getListings({})).listings;

    const ranked = rankRecommendations(pool, intent, context);
    const topMatches = ranked.slice(0, 3);

    // Enrich top match with live D1 transportation routes when user asks "How to Get There"
    if (intent.kind === "how_to_get_there" && topMatches[0]) {
      const detail = await getListingBySlug(topMatches[0].slug);
      if (detail.listing?.transportationRoutes) {
        topMatches[0] = {
          ...topMatches[0],
          transportationRoutes: detail.listing.transportationRoutes,
        };
      }
    }

    const areaLabel = intent.lguName || context?.locationName || "Cebu";

    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const listingsJson = JSON.stringify(
          topMatches.map((c) => ({
            title: c.title,
            slug: c.slug,
            category: c.category,
            location: c.locationLabel,
            priceNote: c.priceNote,
            verification: c.verificationLabel,
            summary: c.summary,
            transportationRoutes: c.transportationRoutes?.slice(0, 2),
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
                content: `${SULITSPOT_CORE_INSTRUCTIONS}\n\nWebsite Knowledge:\n${JSON.stringify(
                  SULITSPOT_WEBSITE_KNOWLEDGE
                )}`,
              },
              ...history.map((turn) => ({
                role: turn.role,
                content: turn.text,
              })),
              {
                role: "user",
                content: `Context: area=${areaLabel}, intent=${intent.kind}, category=${effectiveCategory ?? "any"}, time=${effectiveTime ?? "any"}, budget=${context?.budget ?? "any"}\nUser message: ${message}\n\nLive database listings:\n${listingsJson}`,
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
              intent: intent.kind,
              reply,
              recommendations: intent.kind === "website_help" ? [] : topMatches,
            });
          }
        }
      } catch {
        // Fall through cleanly to grounded local intelligence
      }
    }

    const reply = buildGroundedReply({
      intent,
      ranked: topMatches,
      areaLabel,
      source,
    });

    return NextResponse.json({
      ok: true,
      mode: "grounded-local",
      source,
      intent: intent.kind,
      reply,
      recommendations: intent.kind === "website_help" ? [] : topMatches,
    });
  } catch {
    return NextResponse.json(
      { ok: false, reply: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
