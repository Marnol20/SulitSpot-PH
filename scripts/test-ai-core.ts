/**
 * Automated verification suite for SulitSpot PH AI Core Intelligence System.
 * Run with: node --experimental-strip-types scripts/test-ai-core.ts
 */

import assert from "node:assert/strict";
import {
  buildGroundedReply,
  detectUserIntent,
  rankRecommendations,
} from "../lib/ai-core.ts";
import type { SampleListing } from "../lib/sample-listings.ts";

const TEST_LISTINGS: SampleListing[] = [
  {
    id: "1",
    slug: "la-vie-parisienne",
    title: "La Vie Parisienne",
    category: "Food, Drinks & Dining",
    categorySlug: "food-and-dining",
    locationLabel: "Cebu City",
    lguSlug: "cebu-city",
    lguType: "Highly Urbanized City",
    summary: "French-inspired restaurant and bakery in Cebu City.",
    priceNote: "₱250 – ₱600",
    budgetTier: "300-500",
    timePeriods: ["afternoon", "evening"],
    verificationLabel: "Verified listing",
  },
  {
    id: "2",
    slug: "mactan-shrine",
    title: "Mactan Shrine",
    category: "Travel, Tourism & Experiences",
    categorySlug: "travel-and-experiences",
    locationLabel: "Lapu-Lapu City",
    lguSlug: "lapu-lapu-city",
    lguType: "Highly Urbanized City",
    summary: "Historic waterfront park in Punta Engaño, Lapu-Lapu City.",
    priceNote: "Price not yet listed",
    budgetTier: "free",
    timePeriods: ["morning", "afternoon"],
    verificationLabel: "Unverified listing",
  },
];

function main() {
  // 1. General website help intent
  const helpIntent = detectUserIntent("What is SulitSpot PH and how does it work?");
  assert.equal(helpIntent.kind, "website_help");
  const helpReply = buildGroundedReply({
    intent: helpIntent,
    ranked: [],
    areaLabel: "Cebu",
    source: "d1",
  });
  assert.ok(helpReply.includes("/explore") && helpReply.includes("/map"));
  console.log("PASS 1: General website knowledge & navigation guidance");

  // 2. Category + Cebu LGU + Budget + Time intent
  const foodIntent = detectUserIntent("Where can I eat dinner in Cebu City under ₱500?");
  assert.equal(foodIntent.categorySlug, "food-and-dining");
  assert.equal(foodIntent.lguSlug, "cebu-city");
  assert.equal(foodIntent.maxBudgetPhp, 500);
  assert.equal(foodIntent.timePeriod, "evening");
  console.log("PASS 2: Category, Cebu LGU, PHP budget, and time-of-day extraction");

  // 3. Conversational follow-up inherits location context
  const followUp = detectUserIntent("Which one is cheaper?", [
    { role: "user", text: "Find restaurants in Cebu City" },
    { role: "assistant", text: "Here are spots in Cebu City." },
  ]);
  assert.equal(followUp.kind, "price_comparison");
  assert.equal(followUp.lguSlug, "cebu-city");
  console.log("PASS 3: Multi-turn follow-up context & price comparison intent");

  // 4. Ranking prioritizes verified + matching category + matching LGU
  const ranked = rankRecommendations(TEST_LISTINGS, foodIntent);
  assert.equal(ranked[0].slug, "la-vie-parisienne");
  console.log("PASS 4: Relevance ranking prioritizes verified matching listings");

  // 5. Honest missing transportation fallback
  const routeIntent = detectUserIntent("How do I get to Mactan Shrine from SM City Cebu?");
  assert.equal(routeIntent.kind, "how_to_get_there");
  const routeReply = buildGroundedReply({
    intent: routeIntent,
    ranked: [rankRecommendations(TEST_LISTINGS, routeIntent)[0]],
    areaLabel: "Lapu-Lapu City",
    source: "d1",
  });
  assert.ok(routeReply.includes("not yet verified") && routeReply.includes("google.com/maps"));
  console.log("PASS 5: Honest missing transportation fallback with Google Maps link");

  // 6. Price comparison excludes unpriced listings honestly
  const compareReply = buildGroundedReply({
    intent: followUp,
    ranked: rankRecommendations(TEST_LISTINGS, followUp),
    areaLabel: "Cebu City",
    source: "d1",
  });
  assert.ok(compareReply.includes("La Vie Parisienne") && compareReply.includes("excluded"));
  console.log("PASS 6: Honest price comparison without inventing missing prices");

  console.log("\nALL 6 AI CORE INTELLIGENCE TESTS PASSED!");
}

main();
