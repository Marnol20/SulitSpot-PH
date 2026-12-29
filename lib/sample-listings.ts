import type { BudgetTierId, TimePeriodId } from "@/lib/time-discovery";
import type { TransportationRoute } from "@/lib/transportation";

export interface SamplePackageOption {
  providerName: string;
  packageName: string;
  priceLabel: string;
  inclusions: string;
  exclusions: string;
}

export interface SampleListing {
  id: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  subcategorySlug?: string;
  locationLabel: string;
  lguSlug: string;
  lguType: "Highly Urbanized City" | "Component City" | "Municipality";
  summary: string;
  image?: string;
  priceNote: string;
  budgetTier: BudgetTierId;
  timePeriods: TimePeriodId[];
  verificationLabel: string;
  imageSrc?: string;
  imageAlt?: string;
  samplePackages?: SamplePackageOption[];
  transportationRoutes?: TransportationRoute[];
}

/**
 * Explicitly labeled demo/sample records used only to demonstrate
 * combined Category + Time + Location + Budget filtering.
 * Real verified listings will be loaded from Cloudflare D1.
 */
export const SAMPLE_LISTINGS: SampleListing[] = [
  {
    id: "sample-food-cebu",
    slug: "sample-local-dining-spot",
    title: "Sample Local Dining Spot",
    category: "Food, Drinks & Dining",
    categorySlug: "food-and-dining",
    subcategorySlug: "filipino-cuisine",
    locationLabel: "Cebu City",
    lguSlug: "cebu-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout showing how curated restaurant details, location, and transparent price ranges will appear.",
    priceNote: "Sample range: ₱250 – ₱450 / person",
    budgetTier: "300-500",
    timePeriods: ["noon", "evening"],
    verificationLabel: "Demo preview · Not a real listing",
    imageSrc: "/images/cat-food.jpg",
    imageAlt: "Sample Cebuano dining table with grilled seafood and local dishes",
  },
  {
    id: "sample-activity-lapulapu",
    slug: "sample-island-hopping-package",
    title: "Sample Island Hopping Package",
    category: "Activities, Adventures & Outdoor",
    categorySlug: "activities-and-adventures",
    subcategorySlug: "island-hopping",
    locationLabel: "Lapu-Lapu City",
    lguSlug: "lapu-lapu-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for comparing boat tour packages with clear inclusions, exclusions, and provider details.",
    priceNote: "Sample package: ₱1,500 – ₱2,200 / guest",
    budgetTier: "1000-2500",
    timePeriods: ["morning", "afternoon"],
    verificationLabel: "Demo preview · Not a real listing",
    imageSrc: "/images/cat-activities.jpg",
    imageAlt: "Sample Cebu island hopping boat over clear turquoise water",
    samplePackages: [
      {
        providerName: "Sample Provider A (Demo)",
        packageName: "Shared Boat Day Tour",
        priceLabel: "₱1,500 / guest (Sample)",
        inclusions: "Boat transfer, life vest, snorkeling mask, basic lunch",
        exclusions: "Marine sanctuary environmental fees, hotel pickup",
      },
      {
        providerName: "Sample Provider B (Demo)",
        packageName: "All-In Shared Island Tour",
        priceLabel: "₱2,200 / guest (Sample)",
        inclusions: "Boat transfer, sanctuary fees, snorkeling gear, buffet lunch",
        exclusions: "Hotel pickup outside Mactan",
      },
    ],
  },
  {
    id: "sample-event-mandaue",
    slug: "sample-weekend-food-craft-market",
    title: "Sample Weekend Night Market",
    category: "Happy Hours, Bars & Nightlife",
    categorySlug: "happy-hours-and-nightlife",
    subcategorySlug: "night-markets",
    locationLabel: "Mandaue City",
    lguSlug: "mandaue-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for evening & late-night markets and social venues operating past midnight.",
    priceNote: "Sample entry: Free admission",
    budgetTier: "free",
    timePeriods: ["evening", "late-night"],
    verificationLabel: "Demo preview · Not a real listing",
    imageSrc: "/images/cat-events.jpg",
    imageAlt: "Sample evening night market illuminated by warm string lights",
  },
];
