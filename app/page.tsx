import { CategoryCard } from "@/components/CategoryCard";
import { SampleListingCard } from "@/components/SampleListingCard";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { SAMPLE_LISTINGS } from "@/lib/sample-listings";

const CEBU_HUC_LIST = ["Cebu City", "Mandaue City", "Lapu-Lapu City"];

const TRUST_PILLARS = [
  {
    title: "Curated & Verified Info",
    description:
      "Every published listing will include a source reference and last-verified date — no fabricated businesses, prices, or fake reviews.",
  },
  {
    title: "Fair Price Comparisons",
    description:
      "Compare tour and activity packages with clear inclusions, exclusions, and provider details so you know what is truly sulit.",
  },
  {
    title: "Built for Cebu & Beyond",
    description:
      "Structured around official Philippine Statistics Authority (PSGC) geographic classifications starting with all 53 Cebu LGUs.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-navy-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-navy-700 bg-navy-800 px-3 py-1 text-xs font-medium text-slate-200">
              Starting in Cebu · Expanding across the Philippines
            </p>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Discover worthwhile places, activities, and fair prices across the
              Philippines.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              SulitSpot PH organizes food spots, adventures, events, wellness, and
              transparent package prices in one clean, reliable guide for Filipino
              consumers.
            </p>

            {/* Discovery Search Bar — submits directly to /explore?q=... */}
            <form
              action="/explore"
              method="GET"
              className="mt-7 flex flex-col gap-3 rounded-2xl border border-navy-700 bg-navy-800/80 p-3 sm:flex-row sm:items-center"
              aria-label="Search Cebu places, activities, and events"
            >
              <label htmlFor="discovery-search" className="sr-only">
                Search places, activities, or events
              </label>
              <input
                id="discovery-search"
                name="q"
                type="search"
                placeholder="Search restaurants, island hopping, events in Cebu..."
                className="w-full rounded-xl border border-navy-700 bg-navy-900 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-accent-600 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Explore Cebu
              </button>
            </form>

            <p className="mt-3 text-xs text-slate-400">
              Filter by category or any of the 53 Cebu Local Government Units on the
              Explore page.
            </p>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Explore by Category
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Organized into six practical discovery categories so you can quickly find
            where to eat, what to do, and how packages compare.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DISCOVERY_CATEGORIES.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </section>

      {/* Cebu Initial Coverage Section */}
      <section id="coverage" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-700 uppercase">
                Initial Geographic Focus
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Covering all 53 Cebu Local Government Units
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Our location foundation follows official Philippine Statistics Authority
                (PSGC) records so every city, municipality, and barangay is accurately
                classified from day one.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-2xl font-bold text-navy-900">3</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  Highly Urbanized Cities
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {CEBU_HUC_LIST.join(", ")}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-2xl font-bold text-navy-900">6</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  Component Cities
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Official PSA component cities across Cebu province
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-2xl font-bold text-navy-900">44</p>
                <p className="mt-1 text-sm font-semibold text-navy-900">
                  Municipalities
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  North to south Cebu destinations and local communities
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Listing Previews */}
      <section
        id="sample-previews"
        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Listing Card Preview
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              These clearly labeled sample cards demonstrate how verified Cebu listings
              and package prices will be presented once our database is connected.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
            Demo Content Only
          </span>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {SAMPLE_LISTINGS.map((listing) => (
            <SampleListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      {/* How It Works / Trust Section */}
      <section id="how-it-works" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              Built for Trustworthy Discovery
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              SulitSpot PH is designed around clear, verifiable information rather than
              hype or guesswork.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
              >
                <h3 className="text-base font-semibold text-navy-900">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
