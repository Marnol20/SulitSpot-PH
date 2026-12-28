"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";

interface ExploreFiltersProps {
  initialQuery: string;
  initialCategory: string;
  initialLgu: string;
}

const HUCS = CEBU_LGUS.filter((lgu) => lgu.type === "highly_urbanized_city");
const COMPONENT_CITIES = CEBU_LGUS.filter((lgu) => lgu.type === "component_city");
const MUNICIPALITIES = CEBU_LGUS.filter((lgu) => lgu.type === "municipality");

/**
 * Client-side filter bar that syncs keyword, category, and Cebu LGU selections
 * to URL search parameters so filtered views are shareable and bookmarkable.
 */
export function ExploreFilters({
  initialQuery,
  initialCategory,
  initialLgu,
}: ExploreFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [lgu, setLgu] = useState(initialLgu);

  function applyFilters(nextQuery: string, nextCategory: string, nextLgu: string) {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory) params.set("category", nextCategory);
    if (nextLgu) params.set("lgu", nextLgu);
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters(query, category, lgu);
  }

  function handleReset() {
    setQuery("");
    setCategory("");
    setLgu("");
    router.push("/explore");
  }

  const hasActiveFilters = Boolean(query.trim() || category || lgu);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
      aria-label="Filter discovery listings"
    >
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-4">
          <label htmlFor="explore-q" className="block text-xs font-semibold text-navy-900">
            Keyword
          </label>
          <input
            id="explore-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Food, island hopping, market..."
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-navy-900 placeholder:text-slate-400 focus:border-accent-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label htmlFor="explore-category" className="block text-xs font-semibold text-navy-900">
            Category
          </label>
          <select
            id="explore-category"
            value={category}
            onChange={(e) => {
              const next = e.target.value;
              setCategory(next);
              applyFilters(query, next, lgu);
            }}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-accent-600 focus:outline-none"
          >
            <option value="">All Categories</option>
            {DISCOVERY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="explore-lgu" className="block text-xs font-semibold text-navy-900">
            Cebu Location (53 LGUs)
          </label>
          <select
            id="explore-lgu"
            value={lgu}
            onChange={(e) => {
              const next = e.target.value;
              setLgu(next);
              applyFilters(query, category, next);
            }}
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900 focus:border-accent-600 focus:outline-none"
          >
            <option value="">All Cebu LGUs</option>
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

        <div className="flex items-end gap-2 md:col-span-2">
          <button
            type="submit"
            className="w-full rounded-xl bg-accent-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-700"
          >
            Search
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleReset}
              className="shrink-0 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
