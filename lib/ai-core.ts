/**
 * SulitSpot PH — AI Core Intelligence System
 * Modular, runtime-agnostic knowledge base, intent analyzer, and grounded
 * recommendation engine. Separates:
 *   1. Core AI instructions & response rules
 *   2. Website feature knowledge
 *   3. Live D1 listing & transportation grounding
 *   4. Conversational follow-up context
 */

import type { SampleListing } from "./sample-listings.ts";
import { buildGoogleMapsUrls, formatFareRange, formatTravelTime, getTransportLabel } from "./transportation.ts";

export interface ConversationTurn {
  role: "user" | "assistant";
  text: string;
}

export interface AssistantContext {
  pathname?: string;
  category?: string;
  lgu?: string;
  locationName?: string;
  latitude?: number | null;
  longitude?: number | null;
  budget?: string;
  time?: string;
}

export interface DetectedIntent {
  kind:
    | "website_help"
    | "how_to_get_there"
    | "price_comparison"
    | "events"
    | "discovery";
  categorySlug?: string;
  lguSlug?: string;
  lguName?: string;
  maxBudgetPhp?: number;
  timePeriod?: "morning" | "noon" | "afternoon" | "evening" | "late-night";
  keywords: string[];
}

export const SULITSPOT_CORE_INSTRUCTIONS = `You are SulitSpot AI, the central discovery assistant for SulitSpot PH ("Discover More. Spend Smarter.").
Rules:
- Be friendly, practical, concise, and Filipino-market aware (use PHP ₱ for prices, Asia/Manila time).
- ONLY recommend places from the provided live database JSON. Never invent businesses, prices, ratings, reviews, operating hours, or jeepney route numbers.
- Clearly distinguish verified listings from unverified listings or sample previews.
- If a price, schedule, or transportation route is missing, state honestly that it is not yet verified.
- Never claim a place is currently open unless verified operating hours are provided.`;

export const SULITSPOT_WEBSITE_KNOWLEDGE = {
  name: "SulitSpot PH",
  tagline: "Discover More. Spend Smarter.",
  coverage: "All 53 Cebu Local Government Units (3 Highly Urbanized Cities: Cebu City, Mandaue City, Lapu-Lapu City; 6 Component Cities; 44 Municipalities).",
  pages: [
    { path: "/", purpose: "Homepage with universal search, 11 discovery categories, Discover by Time (Asia/Manila), and automated daily featured picks." },
    { path: "/explore", purpose: "Full Cebu directory with combined Keyword, Category, Subcategory, Time of Day, 53 Cebu LGU, and Budget filters." },
    { path: "/map", purpose: "Interactive Cebu map with 'Use My Current Location', category/budget/time filters, and Google Maps directions." },
    { path: "/listings/[slug]", purpose: "Detailed place page with verified info, PHP price range, Save Spot button, and 'How to Get There' Cebu commute routes." },
    { path: "/saved", purpose: "Your saved Cebu spots." },
    { path: "/submit", purpose: "Suggest a new Cebu place or report incorrect information for admin verification." },
  ],
  timePeriods: [
    "Morning (5:00 AM – 11:00 AM): Breakfast, coffee shops, sunrise views, morning adventures",
    "Noon (11:00 AM – 2:00 PM): Lunch, buffets, food parks, malls, indoor attractions",
    "Afternoon (2:00 PM – 5:00 PM): Cafes, desserts, sightseeing, beaches, spas",
    "Evening (5:00 PM – 9:00 PM): Dinner, sunset spots, happy hours, night markets, live music",
    "Late Night & Midnight (9:00 PM – 5:00 AM): Late-night food, KTV, bars, nightlife",
  ],
};

const LGU_KEYWORDS: Array<{ pattern: RegExp; slug: string; name: string }> = [
  { pattern: /\bcebu city\b|\bit park\b|\bcolon\b|\bbusay\b|\blahug\b/i, slug: "cebu-city", name: "Cebu City" },
  { pattern: /\bmandaue\b/i, slug: "mandaue-city", name: "Mandaue City" },
  { pattern: /\blapu[\s-]?lapu\b|\bmactan\b/i, slug: "lapu-lapu-city", name: "Lapu-Lapu City" },
  { pattern: /\btalisay\b/i, slug: "talisay-city", name: "Talisay City" },
  { pattern: /\bdanao\b/i, slug: "danao-city", name: "Danao City" },
  { pattern: /\bcarcar\b/i, slug: "carcar-city", name: "Carcar City" },
  { pattern: /\bnaga\b/i, slug: "naga-city", name: "Naga City" },
  { pattern: /\btoledo\b/i, slug: "toledo-city", name: "Toledo City" },
  { pattern: /\bbogo\b/i, slug: "bogo-city", name: "Bogo City" },
  { pattern: /\bmoalboal\b/i, slug: "moalboal", name: "Moalboal" },
  { pattern: /\boslob\b/i, slug: "oslob", name: "Oslob" },
  { pattern: /\bbadian\b|\bkawasan\b/i, slug: "badian", name: "Badian" },
  { pattern: /\bbantayan\b/i, slug: "bantayan", name: "Bantayan" },
  { pattern: /\bconsolacion\b/i, slug: "consolacion", name: "Consolacion" },
  { pattern: /\bliloan\b/i, slug: "liloan", name: "Liloan" },
  { pattern: /\bcordova\b/i, slug: "cordova", name: "Cordova" },
  { pattern: /\bminglanilla\b/i, slug: "minglanilla", name: "Minglanilla" },
];

const CATEGORY_PATTERNS: Array<{ pattern: RegExp; slug: string }> = [
  { pattern: /\b(eat|food|restaurant|cafe|coffee|breakfast|lunch|dinner|buffet|dessert|pastry|dining)\b/i, slug: "food-and-dining" },
  { pattern: /\b(bar|nightlife|happy hour|club|ktv|karaoke|drinks|rooftop)\b/i, slug: "happy-hours-and-nightlife" },
  { pattern: /\b(island hopping|diving|snorkel|hike|canyoneering|waterfall|outdoor|adventure|beach)\b/i, slug: "activities-and-adventures" },
  { pattern: /\b(landmark|tourist|heritage|museum|resort|staycation|sightseeing|travel|shrine|fort|temple|cross|lookout)\b/i, slug: "travel-and-experiences" },
  { pattern: /\b(event|concert|festival|fiesta|market|weekend happening|workshop)\b/i, slug: "events-and-entertainment" },
  { pattern: /\b(spa|massage|wellness|relax|yoga|gym|salon)\b/i, slug: "wellness-and-lifestyle" },
  { pattern: /\b(family|kids|pet|dog park|playground)\b/i, slug: "family-and-pet-friendly" },
  { pattern: /\b(shop|mall|ukay|thrift|souvenir|bazaar)\b/i, slug: "shopping-and-markets" },
  { pattern: /\b(deal|discount|promo|cheap|budget|affordable)\b/i, slug: "price-comparison" },
];

/**
 * Analyzes the user's message and recent history to extract intent, Cebu LGU,
 * category, budget ceiling (PHP), and time-of-day preference.
 */
export function detectUserIntent(
  message: string,
  history: ConversationTurn[] = []
): DetectedIntent {
  const lower = message.toLowerCase();
  const combinedRecent = `${history
    .slice(-4)
    .map((h) => h.text)
    .join(" ")} ${message}`;

  let kind: DetectedIntent["kind"] = "discovery";
  if (
    /\b(what is sulitspot|how does sulitspot|how do i use|how to submit|how to save|what can you do|help me use)\b/i.test(
      lower
    )
  ) {
    kind = "website_help";
  } else if (
    /\b(how to get|how do i get|directions|commute|jeepney|bus to|from sm|from it park|from ayala|route to)\b/i.test(
      lower
    )
  ) {
    kind = "how_to_get_there";
  } else if (/\b(cheaper|cheapest|compare|comparison|price difference)\b/i.test(lower)) {
    kind = "price_comparison";
  } else if (/\b(event|concert|festival|this weekend|happening)\b/i.test(lower)) {
    kind = "events";
  }

  let lguSlug: string | undefined;
  let lguName: string | undefined;
  for (const item of LGU_KEYWORDS) {
    if (item.pattern.test(message)) {
      lguSlug = item.slug;
      lguName = item.name;
      break;
    }
  }
  // Inherit LGU from recent conversation if not stated in this follow-up
  if (!lguSlug) {
    for (const item of LGU_KEYWORDS) {
      if (item.pattern.test(combinedRecent)) {
        lguSlug = item.slug;
        lguName = item.name;
        break;
      }
    }
  }

  let categorySlug: string | undefined;
  for (const item of CATEGORY_PATTERNS) {
    if (item.pattern.test(message)) {
      categorySlug = item.slug;
      break;
    }
  }

  // Extract explicit PHP budget (e.g. "₱500", "500 pesos", "under 300")
  let maxBudgetPhp: number | undefined;
  const budgetMatch = message.match(/(?:₱|php|under|with|budget)\s*(\d[\d,]*)/i);
  if (budgetMatch) {
    const parsed = Number(budgetMatch[1].replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed >= 0) {
      maxBudgetPhp = parsed;
    }
  } else if (/\bfree\b/i.test(lower)) {
    maxBudgetPhp = 0;
  }

  let timePeriod: DetectedIntent["timePeriod"];
  if (/\b(morning|breakfast|sunrise)\b/i.test(lower)) timePeriod = "morning";
  else if (/\b(noon|lunch)\b/i.test(lower)) timePeriod = "noon";
  else if (/\b(afternoon|merienda)\b/i.test(lower)) timePeriod = "afternoon";
  else if (/\b(evening|dinner|sunset|tonight)\b/i.test(lower)) timePeriod = "evening";
  else if (/\b(late night|midnight|overnight)\b/i.test(lower)) timePeriod = "late-night";

  const keywords = lower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !["the", "and", "for", "with", "what", "where", "can", "how", "are", "you", "find"].includes(w));

  return {
    kind,
    categorySlug,
    lguSlug,
    lguName,
    maxBudgetPhp,
    timePeriod,
    keywords,
  };
}

function parseFirstPhpAmount(priceNote: string): number | null {
  const match = priceNote.match(/₱\s*(\d[\d,]*)/);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ""));
  return Number.isFinite(num) ? num : null;
}

/**
 * Ranks real listings based on relevance, location, category, budget,
 * verification status, and keyword match.
 */
export function rankRecommendations(
  listings: SampleListing[],
  intent: DetectedIntent,
  context?: AssistantContext
): Array<SampleListing & { matchReason: string }> {
  const targetLgu = intent.lguSlug || context?.lgu;
  const targetCategory = intent.categorySlug || context?.category;

  const scored = listings.map((item) => {
    let score = 0;
    const reasons: string[] = [];

    if (item.verificationLabel.toLowerCase().includes("verified") && !item.verificationLabel.toLowerCase().includes("unverified")) {
      score += 3;
      reasons.push("Verified");
    }
    if (targetLgu && item.lguSlug === targetLgu) {
      score += 4;
      reasons.push(item.locationLabel);
    }
    if (targetCategory && item.categorySlug === targetCategory) {
      score += 4;
      reasons.push(item.category);
    }
    if (intent.timePeriod && item.timePeriods.includes(intent.timePeriod)) {
      score += 2;
    }

    const parsedPrice = parseFirstPhpAmount(item.priceNote);
    if (intent.maxBudgetPhp !== undefined && parsedPrice !== null && parsedPrice <= intent.maxBudgetPhp) {
      score += 3;
      reasons.push(`Within ₱${intent.maxBudgetPhp.toLocaleString("en-PH")}`);
    }

    const hay = `${item.title} ${item.category} ${item.locationLabel} ${item.summary}`.toLowerCase();
    for (const kw of intent.keywords) {
      if (hay.includes(kw)) score += 2;
    }

    return {
      ...item,
      score,
      matchReason: reasons.slice(0, 2).join(" · ") || item.locationLabel,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map(({ score: _score, ...rest }) => rest);
}

/**
 * Builds a grounded, honest reply when OpenAI is not configured or as a reliable fallback.
 */
export function buildGroundedReply(params: {
  intent: DetectedIntent;
  ranked: Array<SampleListing & { matchReason: string }>;
  areaLabel: string;
  source: "d1" | "sample-fallback";
}): string {
  const { intent, ranked, areaLabel, source } = params;

  if (intent.kind === "website_help") {
    return (
      "SulitSpot PH ('Discover More. Spend Smarter.') helps you discover verified places, food, activities, events, and deals across all 53 Cebu cities and towns. " +
      "You can browse by category and time of day on Explore (/explore), use your current location on the Interactive Map (/map), check 'How to Get There' commute directions on any listing page, or suggest a Cebu spot via /submit."
    );
  }

  if (intent.kind === "how_to_get_there") {
    const top = ranked[0];
    if (!top) {
      return "Tell me which Cebu place you want to visit and I'll check its verified transportation routes and Google Maps directions.";
    }
    const routes = top.transportationRoutes ?? [];
    if (routes.length > 0) {
      const r = routes[0];
      return (
        `To reach ${top.title} (${top.locationLabel}) from ${r.startingPoint}: take ${getTransportLabel(r.transportationType)}` +
        `${r.routeName ? ` (${r.routeName})` : ""}. ` +
        `Travel time: ${formatTravelTime(r.estimatedMinTravelTime, r.estimatedMaxTravelTime)} · ` +
        `Fare: ${formatFareRange(r.estimatedMinFarePhp, r.estimatedMaxFarePhp, r.fareBasis)}. ` +
        `Open the listing card below to see all starting points and Google Maps directions.`
      );
    }
    const { destinationUrl } = buildGoogleMapsUrls({
      destinationName: top.title,
      lguName: top.locationLabel,
    });
    return `Transportation routes for ${top.title} (${top.locationLabel}) are not yet verified in our database. You can open it directly in Google Maps (${destinationUrl}) or tap "Show on Map" below.`;
  }

  if (intent.kind === "price_comparison") {
    const priced = ranked
      .map((item) => ({ item, php: parseFirstPhpAmount(item.priceNote) }))
      .filter((x): x is { item: SampleListing & { matchReason: string }; php: number } => x.php !== null)
      .sort((a, b) => a.php - b.php);

    if (priced.length === 0) {
      return `None of the matching listings around ${areaLabel} have verified PHP prices listed yet, so I can't compare which one is cheaper. Check each card below for details.`;
    }
    const summary = priced
      .slice(0, 3)
      .map((p) => `${p.item.title} (${p.item.priceNote})`)
      .join(" vs. ");
    return `Based on available listed prices: ${summary}. Note that listings without a confirmed price are excluded from price comparisons.`;
  }

  if (ranked.length === 0) {
    return `I didn't find any listings matching those filters around ${areaLabel} yet. Try clearing a filter, choosing another Cebu city or town, or suggesting a place on /submit.`;
  }

  const note =
    source === "sample-fallback"
      ? " (Note: these are sample previews while live listings are being curated.)"
      : "";

  return `Here are ${Math.min(ranked.length, 3)} relevant spots around ${areaLabel}${
    intent.timePeriod ? ` for ${intent.timePeriod.replace("-", " ")}` : ""
  }${intent.maxBudgetPhp !== undefined ? ` within ₱${intent.maxBudgetPhp.toLocaleString("en-PH")}` : ""}. Tap any card for details, directions, or "Show on Map".${note}`;
}
