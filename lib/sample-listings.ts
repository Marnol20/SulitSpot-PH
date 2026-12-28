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
  locationLabel: string;
  lguSlug: string;
  lguType: "Highly Urbanized City" | "Component City" | "Municipality";
  summary: string;
  priceNote: string;
  verificationLabel: string;
  samplePackages?: SamplePackageOption[];
}

/**
 * Explicitly labeled demo/sample records used only to demonstrate
 * the discovery cards and detail page layout. Real verified listings
 * will be loaded from Cloudflare D1 in a later milestone.
 */
export const SAMPLE_LISTINGS: SampleListing[] = [
  {
    id: "sample-food-cebu",
    slug: "sample-local-dining-spot",
    title: "Sample Local Dining Spot",
    category: "Food & Dining",
    categorySlug: "food-and-dining",
    locationLabel: "Cebu City",
    lguSlug: "cebu-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout showing how curated restaurant details, location, and transparent price ranges will appear.",
    priceNote: "Sample range: ₱250 – ₱450 / person",
    verificationLabel: "Demo preview · Not a real listing",
  },
  {
    id: "sample-activity-lapulapu",
    slug: "sample-island-hopping-package",
    title: "Sample Island Hopping Package",
    category: "Activities & Adventures",
    categorySlug: "activities-and-adventures",
    locationLabel: "Lapu-Lapu City",
    lguSlug: "lapu-lapu-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for comparing boat tour packages with clear inclusions, exclusions, and provider details.",
    priceNote: "Sample package: ₱1,500 – ₱2,200 / guest",
    verificationLabel: "Demo preview · Not a real listing",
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
    title: "Sample Weekend Food & Craft Market",
    category: "Events & Entertainment",
    categorySlug: "events-and-entertainment",
    locationLabel: "Mandaue City",
    lguSlug: "mandaue-city",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for upcoming community markets and events with verified dates and automatic expiry.",
    priceNote: "Sample entry: Free admission",
    verificationLabel: "Demo preview · Not a real listing",
  },
];
