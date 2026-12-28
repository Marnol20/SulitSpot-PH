export interface DiscoveryCategory {
  slug: string;
  name: string;
  description: string;
  examples: string[];
  icon: "utensils" | "compass" | "map-pin" | "calendar" | "sparkles" | "scale";
}

export const DISCOVERY_CATEGORIES: DiscoveryCategory[] = [
  {
    slug: "food-and-dining",
    name: "Food & Dining",
    description:
      "Restaurants, cafes, local food spots, buffets, dessert shops, and nightlife.",
    examples: ["Restaurants", "Cafes", "Local food spots", "Buffets"],
    icon: "utensils",
  },
  {
    slug: "activities-and-adventures",
    name: "Activities & Adventures",
    description:
      "Island hopping, snorkeling, scuba diving, hiking, camping, and outdoor thrills.",
    examples: ["Island hopping", "Snorkeling", "Hiking", "Water activities"],
    icon: "compass",
  },
  {
    slug: "travel-and-experiences",
    name: "Travel & Experiences",
    description:
      "Tourist attractions, day trips, resorts, beaches, nature spots, and culture.",
    examples: ["Day trips", "Beaches", "Resorts", "Cultural spots"],
    icon: "map-pin",
  },
  {
    slug: "events-and-entertainment",
    name: "Events & Entertainment",
    description:
      "Concerts, local festivals, night markets, live music, and community exhibitions.",
    examples: ["Night markets", "Festivals", "Live music", "Exhibitions"],
    icon: "calendar",
  },
  {
    slug: "wellness-and-lifestyle",
    name: "Wellness & Lifestyle",
    description:
      "Spas, massage services, wellness centers, and relaxing recreational spaces.",
    examples: ["Spas", "Massage", "Wellness centers", "Recreation"],
    icon: "sparkles",
  },
  {
    slug: "price-comparison",
    name: "Price Comparison",
    description:
      "Side-by-side activity and tour packages with clear inclusions and fees.",
    examples: ["Tour packages", "Activity rates", "Inclusions", "Providers"],
    icon: "scale",
  },
];
