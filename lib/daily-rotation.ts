import { getListings } from "@/lib/db";
import type { SampleListing } from "@/lib/sample-listings";
import { getManilaDailyTheme, type DailyTheme } from "@/lib/daily-rotation-core";

export * from "@/lib/daily-rotation-core";

/**
 * Loads today's rotated featured listings (or safely falls back to sample previews).
 */
export async function getTodaysFeaturedListings(): Promise<{
  theme: DailyTheme;
  listings: SampleListing[];
  source: "d1" | "sample-fallback";
}> {
  const theme = getManilaDailyTheme();
  const { listings, source } = await getListings({});
  return {
    theme,
    listings: listings.slice(0, 3),
    source,
  };
}
