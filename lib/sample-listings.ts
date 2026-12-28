export interface SampleListing {
  id: string;
  title: string;
  category: string;
  locationLabel: string;
  lguType: "Highly Urbanized City" | "Component City" | "Municipality";
  summary: string;
  priceNote: string;
  verificationLabel: string;
}

/**
 * Explicitly labeled demo/sample records used only to demonstrate
 * the Milestone 1 card layout. Real verified listings will be loaded
 * from Cloudflare D1 in a later milestone.
 */
export const SAMPLE_LISTINGS: SampleListing[] = [
  {
    id: "sample-food-cebu",
    title: "Sample Local Dining Spot",
    category: "Food & Dining",
    locationLabel: "Cebu City",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout showing how curated restaurant details, location, and transparent price ranges will appear.",
    priceNote: "Sample range: ₱250 – ₱450 / person",
    verificationLabel: "Demo preview · Not a real listing",
  },
  {
    id: "sample-activity-lapulapu",
    title: "Sample Island Hopping Package",
    category: "Activities & Adventures",
    locationLabel: "Lapu-Lapu City",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for comparing boat tour packages with clear inclusions, exclusions, and provider details.",
    priceNote: "Sample package: ₱1,500 – ₱2,200 / guest",
    verificationLabel: "Demo preview · Not a real listing",
  },
  {
    id: "sample-event-mandaue",
    title: "Sample Weekend Food & Craft Market",
    category: "Events & Entertainment",
    locationLabel: "Mandaue City",
    lguType: "Highly Urbanized City",
    summary:
      "Example layout for upcoming community markets and events with verified dates and automatic expiry.",
    priceNote: "Sample entry: Free admission",
    verificationLabel: "Demo preview · Not a real listing",
  },
];
