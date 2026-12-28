import type { Metadata } from "next";
import Link from "next/link";
import { ExploreFilters } from "@/components/ExploreFilters";
import { SampleListingCard } from "@/components/SampleListingCard";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { getListings } from "@/lib/db";
import {
  BUDGET_TIERS,
  TIME_PERIODS,
  type BudgetTierId,
  type TimePeriodId,
} from "@/lib/time-discovery";

export const metadata: Metadata = {
  title: "Explore Cebu — SulitSpot PH",
  description:
    "Combine categories, time of day, budget, and all 53 Cebu Local Government Units on SulitSpot PH.",
};

interface ExplorePageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    subcategory?: string;
    time?: string;
    lgu?: string;
    budget?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const categorySlug = (params.category ?? "").trim();
  const subcategorySlug = (params.subcategory ?? "").trim();
  const timeSlug = (params.time ?? "").trim() as TimePeriodId | "";
  const lguSlug = (params.lgu ?? "").trim();
  const budgetSlug = (params.budget ?? "").trim() as BudgetTierId | "";

  const { listings: filteredListings, source } = await getListings({
    query,
    categorySlug: categorySlug || undefined,
    subcategorySlug: subcategorySlug || undefined,
    timePeriod: timeSlug || undefined,
    lguSlug: lguSlug || undefined,
    budgetTier: budgetSlug || undefined,
  });

  const activeCategory = DISCOVERY_CATEGORIES.find((c) => c.slug === categorySlug);
  const activeTime = TIME_PERIODS.find((t) => t.id === timeSlug);
  const activeLgu = CEBU_LGUS.find((l) => l.slug === lguSlug);
  const activeBudget = BUDGET_TIERS.find((b) => b.id === budgetSlug);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Explore Cebu
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
            Find Places, Activities &amp; Events
          </h1>
        </div>
        <span
          className={
            source === "d1"
              ? "inline-flex w-fit items-center rounded-full border border-seaglass-border bg-seaglass-soft px-3 py-1 text-xs font-medium text-seaglass-text"
              : "inline-flex w-fit items-center rounded-full border border-status-warning-border bg-status-warning-bg px-3 py-1 text-xs font-medium text-status-warning"
          }
        >
          {source === "d1"
            ? "Verified Cebu Directory"
            : "Preview Mode · Verified listings coming soon"}
        </span>
      </div>

      <div className="mt-6">
        <ExploreFilters
          initialQuery={query}
          initialCategory={categorySlug}
          initialSubcategory={subcategorySlug}
          initialTime={timeSlug}
          initialLgu={lguSlug}
          initialBudget={budgetSlug}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 text-sm text-forest-secondary">
        <p>
          Showing{" "}
          <span className="font-semibold text-ocean">{filteredListings.length}</span>{" "}
          sample {filteredListings.length === 1 ? "preview" : "previews"}
          {activeCategory ? ` in ${activeCategory.name}` : ""}
          {activeTime ? ` · ${activeTime.label}` : ""}
          {activeLgu ? ` · ${activeLgu.name}` : ""}
          {activeBudget ? ` · ${activeBudget.label}` : ""}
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
        <div className="mt-6 rounded-2xl border border-border-island bg-surface p-8 text-center">
          <h2 className="text-base font-semibold text-ocean">No places found.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-forest-secondary">
            Try changing your location or removing some filters. More verified Cebu
            listings are being added soon.
          </p>
          <Link
            href="/explore"
            className="btn-press mt-5 inline-flex rounded-xl bg-ocean px-4 py-2 text-sm font-semibold text-white hover:bg-ocean-soft"
          >
            Clear Filters
          </Link>
        </div>
      )}
    </div>
  );
}
