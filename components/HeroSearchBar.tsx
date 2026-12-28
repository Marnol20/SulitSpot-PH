import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { TIME_PERIODS } from "@/lib/time-discovery";

const HUCS = CEBU_LGUS.filter((lgu) => lgu.type === "highly_urbanized_city");
const COMPONENT_CITIES = CEBU_LGUS.filter((lgu) => lgu.type === "component_city");
const MUNICIPALITIES = CEBU_LGUS.filter((lgu) => lgu.type === "municipality");

/**
 * Multi-field discovery search bar combining What (Category), When (Time Period),
 * and Where (53 Cebu LGUs) — submits directly to /explore via GET params.
 */
export function HeroSearchBar() {
  return (
    <form
      action="/explore"
      method="GET"
      aria-label="Search places, activities, categories, time periods, and Cebu locations"
      className="rounded-2xl border border-border-island bg-surface p-3 shadow-lg shadow-ocean/10 sm:p-4"
    >
      <div className="grid gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-3">
          <label
            htmlFor="hero-search-q"
            className="block text-[11px] font-semibold tracking-wider text-forest-muted uppercase"
          >
            Keyword
          </label>
          <input
            id="hero-search-q"
            name="q"
            type="search"
            placeholder="Search places, activities, restaurants, or events..."
            className="mt-1 w-full rounded-xl border border-border-island bg-cream px-3 py-2.5 text-sm text-forest placeholder:text-forest-muted focus:border-ocean focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="hero-search-category"
            className="block text-[11px] font-semibold tracking-wider text-forest-muted uppercase"
          >
            Category
          </label>
          <select
            id="hero-search-category"
            name="category"
            defaultValue=""
            className="mt-1 w-full rounded-xl border border-border-island bg-cream px-3 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">All Categories</option>
            {DISCOVERY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="hero-search-time"
            className="block text-[11px] font-semibold tracking-wider text-forest-muted uppercase"
          >
            When
          </label>
          <select
            id="hero-search-time"
            name="time"
            defaultValue=""
            className="mt-1 w-full rounded-xl border border-border-island bg-cream px-3 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">Any Time</option>
            {TIME_PERIODS.map((period) => (
              <option key={period.id} value={period.id}>
                {period.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="hero-search-lgu"
            className="block text-[11px] font-semibold tracking-wider text-forest-muted uppercase"
          >
            Location
          </label>
          <select
            id="hero-search-lgu"
            name="lgu"
            defaultValue=""
            className="mt-1 w-full rounded-xl border border-border-island bg-cream px-3 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">All Cebu Cities &amp; Towns</option>
            <optgroup label="Highly Urbanized Cities (3)">
              {HUCS.map((lgu) => (
                <option key={lgu.slug} value={lgu.slug}>
                  {lgu.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Component Cities (6)">
              {COMPONENT_CITIES.map((lgu) => (
                <option key={lgu.slug} value={lgu.slug}>
                  {lgu.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Municipalities (44)">
              {MUNICIPALITIES.map((lgu) => (
                <option key={lgu.slug} value={lgu.slug}>
                  {lgu.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <div className="md:col-span-2">
          <button
            type="submit"
            className="btn-press w-full rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
          >
            Find Places
          </button>
        </div>
      </div>
    </form>
  );
}
