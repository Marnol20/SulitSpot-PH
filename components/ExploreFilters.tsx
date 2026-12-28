"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { BUDGET_TIERS, TIME_PERIODS } from "@/lib/time-discovery";

interface ExploreFiltersProps {
  initialQuery: string;
  initialCategory: string;
  initialSubcategory: string;
  initialTime: string;
  initialLgu: string;
  initialBudget: string;
}

const HUCS = CEBU_LGUS.filter((lgu) => lgu.type === "highly_urbanized_city");
const COMPONENT_CITIES = CEBU_LGUS.filter((lgu) => lgu.type === "component_city");
const MUNICIPALITIES = CEBU_LGUS.filter((lgu) => lgu.type === "municipality");

/**
 * Unified discovery filter bar supporting combined Keyword + Category +
 * Subcategory + Time Period + Cebu LGU + Budget filtering via URL params.
 */
export function ExploreFilters({
  initialQuery,
  initialCategory,
  initialSubcategory,
  initialTime,
  initialLgu,
  initialBudget,
}: ExploreFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [time, setTime] = useState(initialTime);
  const [lgu, setLgu] = useState(initialLgu);
  const [budget, setBudget] = useState(initialBudget);

  const selectedCategoryObj = DISCOVERY_CATEGORIES.find((c) => c.slug === category);

  function pushFilters(next: {
    q: string;
    category: string;
    subcategory: string;
    time: string;
    lgu: string;
    budget: string;
  }) {
    const params = new URLSearchParams();
    if (next.q.trim()) params.set("q", next.q.trim());
    if (next.category) params.set("category", next.category);
    if (next.subcategory) params.set("subcategory", next.subcategory);
    if (next.time) params.set("time", next.time);
    if (next.lgu) params.set("lgu", next.lgu);
    if (next.budget) params.set("budget", next.budget);
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/explore?${qs}` : "/explore");
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    pushFilters({ q: query, category, subcategory, time, lgu, budget });
  }

  function handleReset() {
    setQuery("");
    setCategory("");
    setSubcategory("");
    setTime("");
    setLgu("");
    setBudget("");
    router.push("/explore");
  }

  const activeFilterCount = [category, subcategory, time, lgu, budget].filter(Boolean).length;
  const hasActiveFilters = Boolean(query.trim() || activeFilterCount > 0);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border-island bg-surface p-4 shadow-xs sm:p-5"
      aria-label="Filter discovery listings"
    >
      {/* Mobile-only compact search bar + Filters bottom-sheet trigger */}
      <div className="flex items-center gap-2 md:hidden">
        <label htmlFor="explore-q-mobile" className="sr-only">
          Search places, activities, or events
        </label>
        <input
          id="explore-q-mobile"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Cebu spots, happy hours..."
          className="min-h-11 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2 text-sm text-forest placeholder:text-forest-muted focus:border-ocean focus:bg-surface focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setMobileSheetOpen((prev) => !prev)}
          aria-expanded={mobileSheetOpen}
          className="btn-press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-border-strong bg-cream px-3.5 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
        >
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-ocean">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Full filter grid: organized 1-col mobile, 2-col tablet, 12-col desktop */}
      <div className={`${mobileSheetOpen ? "mt-4 block border-t border-sand pt-4" : "hidden"} md:mt-0 md:block md:border-t-0 md:pt-0`}>
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="hidden md:block sm:col-span-2 lg:col-span-3">
          <label htmlFor="explore-q" className="block text-xs font-semibold text-ocean">
            Keyword
          </label>
          <input
            id="explore-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Food, happy hour, island..."
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest placeholder:text-forest-muted focus:border-ocean focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="lg:col-span-3">
          <label htmlFor="explore-category" className="block text-xs font-semibold text-ocean">
            Category
          </label>
          <select
            id="explore-category"
            value={category}
            onChange={(e) => {
              const nextCat = e.target.value;
              setCategory(nextCat);
              setSubcategory("");
              pushFilters({
                q: query,
                category: nextCat,
                subcategory: "",
                time,
                lgu,
                budget,
              });
            }}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">All 11 Categories</option>
            {DISCOVERY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="explore-time" className="block text-xs font-semibold text-ocean">
            Time of Day
          </label>
          <select
            id="explore-time"
            value={time}
            onChange={(e) => {
              const nextTime = e.target.value;
              setTime(nextTime);
              pushFilters({
                q: query,
                category,
                subcategory,
                time: nextTime,
                lgu,
                budget,
              });
            }}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">Any Time</option>
            {TIME_PERIODS.map((period) => (
              <option key={period.id} value={period.id}>
                {period.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="explore-lgu" className="block text-xs font-semibold text-ocean">
            Cebu Location
          </label>
          <select
            id="explore-lgu"
            value={lgu}
            onChange={(e) => {
              const nextLgu = e.target.value;
              setLgu(nextLgu);
              pushFilters({
                q: query,
                category,
                subcategory,
                time,
                lgu: nextLgu,
                budget,
              });
            }}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">All 53 LGUs</option>
            <optgroup label="Highly Urbanized Cities (3)">
              {HUCS.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Component Cities (6)">
              {COMPONENT_CITIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Municipalities (44)">
              {MUNICIPALITIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="lg:col-span-2">
          <label htmlFor="explore-budget" className="block text-xs font-semibold text-ocean">
            Budget
          </label>
          <select
            id="explore-budget"
            value={budget}
            onChange={(e) => {
              const nextBudget = e.target.value;
              setBudget(nextBudget);
              pushFilters({
                q: query,
                category,
                subcategory,
                time,
                lgu,
                budget: nextBudget,
              });
            }}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">Any Budget</option>
            {BUDGET_TIERS.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dynamic Subcategory Row + Action Buttons */}
      <div className="mt-3 flex flex-col gap-3 border-t border-sand pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          {selectedCategoryObj ? (
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="explore-subcategory"
                className="text-xs font-semibold text-seaglass-text"
              >
                Subcategory:
              </label>
              <select
                id="explore-subcategory"
                value={subcategory}
                onChange={(e) => {
                  const nextSub = e.target.value;
                  setSubcategory(nextSub);
                  pushFilters({
                    q: query,
                    category,
                    subcategory: nextSub,
                    time,
                    lgu,
                    budget,
                  });
                }}
                className="rounded-lg border border-border-strong bg-cream px-2.5 py-1.5 text-xs text-forest focus:border-ocean focus:bg-surface focus:outline-none"
              >
                <option value="">All in {selectedCategoryObj.shortName}</option>
                {selectedCategoryObj.subcategories.map((sub) => (
                  <option key={sub.slug} value={sub.slug}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-xs text-forest-muted">
              Select a category to refine by specific subcategory (e.g., Happy Hours,
              Island Hopping, Ukay-Ukay).
            </p>
          )}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="submit"
            disabled={isPending}
            onClick={() => setMobileSheetOpen(false)}
            className="btn-press flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean sm:flex-none sm:py-2"
          >
            {isPending ? "Finding places for you..." : "Find Places"}
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="btn-press rounded-xl border border-border-strong bg-surface px-3.5 py-2.5 text-sm font-medium text-forest hover:bg-sand-subtle sm:py-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>
      </div>

      {/* Removable active filter pills */}
      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-sand pt-3">
          {query.trim() && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                pushFilters({ q: "", category, subcategory, time, lgu, budget });
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-seaglass-soft px-2.5 py-1 text-xs font-medium text-seaglass-text hover:bg-seaglass-border/60"
            >
              <span>&ldquo;{query.trim()}&rdquo;</span>
              <span aria-hidden="true">&times;</span>
            </button>
          )}
          {selectedCategoryObj && (
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setSubcategory("");
                pushFilters({ q: query, category: "", subcategory: "", time, lgu, budget });
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-seaglass-soft px-2.5 py-1 text-xs font-medium text-seaglass-text hover:bg-seaglass-border/60"
            >
              <span>{selectedCategoryObj.shortName}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          )}
          {time && (
            <button
              type="button"
              onClick={() => {
                setTime("");
                pushFilters({ q: query, category, subcategory, time: "", lgu, budget });
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-seaglass-soft px-2.5 py-1 text-xs font-medium text-seaglass-text hover:bg-seaglass-border/60"
            >
              <span>{TIME_PERIODS.find((t) => t.id === time)?.label ?? time}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          )}
          {lgu && (
            <button
              type="button"
              onClick={() => {
                setLgu("");
                pushFilters({ q: query, category, subcategory, time, lgu: "", budget });
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-seaglass-soft px-2.5 py-1 text-xs font-medium text-seaglass-text hover:bg-seaglass-border/60"
            >
              <span>{CEBU_LGUS.find((l) => l.slug === lgu)?.name ?? lgu}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          )}
          {budget && (
            <button
              type="button"
              onClick={() => {
                setBudget("");
                pushFilters({ q: query, category, subcategory, time, lgu, budget: "" });
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-full bg-seaglass-soft px-2.5 py-1 text-xs font-medium text-seaglass-text hover:bg-seaglass-border/60"
            >
              <span>{BUDGET_TIERS.find((b) => b.id === budget)?.label ?? budget}</span>
              <span aria-hidden="true">&times;</span>
            </button>
          )}
        </div>
      )}
    </form>
  );
}
