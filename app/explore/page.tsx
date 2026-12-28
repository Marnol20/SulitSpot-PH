import type { Metadata } from "next";
import Link from "next/link";
import { ExploreFilters } from "@/components/ExploreFilters";
import { SampleListingCard } from "@/components/SampleListingCard";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { SAMPLE_LISTINGS } from "@/lib/sample-listings";

export const metadata: Metadata = {
  title: "Explore Cebu — SulitSpot PH",
  description:
    "Browse categories and filter across all 53 Cebu Local Government Units on SulitSpot PH.",
};

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    lgu?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const categorySlug = (params.category ?? "").trim();
  const lguSlug = (params.lgu ?? "").trim();

  const normalizedQuery = query.toLowerCase();

  // Filter sample listings against active search parameters
  const filteredListings = SAMPLE_LISTINGS.filter((item) => {
    if (categorySlug && item.categorySlug !== categorySlug) return false;
    if (lguSlug && item.lguSlug !== lguSlug) return false;
    if (normalizedQuery) {
      const haystack = `${item.title} ${item.category} ${item.locationLabel} ${item.summary}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const activeCategory = DISCOVERY_CATEGORIES.find((c) => c.slug === categorySlug);
  const activeLgu = CEBU_LGUS.find((l) => l.slug === lguSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-accent-700 uppercase">
            Cebu Discovery
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Explore Places, Activities &amp; Events
          </h1>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
          Showing Sample Previews · D1 Database Coming Next
        </span>
      </div>

      <div className="mt-6">
        <ExploreFilters
          initialQuery={query}
          initialCategory={categorySlug}
          initialLgu={lguSlug}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
        <p>
          Showing <span className="font-semibold text-navy-900">{filteredListings.length}</span>{" "}
          sample {filteredListings.length === 1 ? "preview" : "previews"}
          {activeCategory ? ` in ${activeCategory.name}` : ""}
          {activeLgu ? ` · ${activeLgu.name}` : ""}
          {query ? ` matching "${query}"` : ""}
        </p>
      </div>

      {filteredListings.length > 0 ? (
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {filteredListings.map((listing) => (
            <SampleListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-base font-semibold text-navy-900">
            No sample previews match those filters yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Verified listings for{" "}
            {activeLgu ? activeLgu.name : "this selection"} will appear here once we
            connect Cloudflare D1 and curate verified Cebu records.
          </p>
          <Link
            href="/explore"
            className="mt-5 inline-flex rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
          >
            Clear Filters
          </Link>
        </div>
      )}
    </div>
  );
}
