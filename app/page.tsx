import Link from "next/link";
import { CategoryCard } from "@/components/CategoryCard";
import { DiscoverByTimeSection } from "@/components/DiscoverByTimeSection";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { SampleListingCard } from "@/components/SampleListingCard";
import { DISCOVERY_CATEGORIES, FEATURED_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { SAMPLE_LISTINGS } from "@/lib/sample-listings";

const FEATURED_LGUS = [
  { slug: "cebu-city", label: "Cebu City", tag: "Highly Urbanized City" },
  { slug: "lapu-lapu-city", label: "Lapu-Lapu City", tag: "Highly Urbanized City" },
  { slug: "mandaue-city", label: "Mandaue City", tag: "Highly Urbanized City" },
  { slug: "moalboal", label: "Moalboal", tag: "Municipality" },
  { slug: "bantayan", label: "Bantayan", tag: "Municipality" },
  { slug: "oslob", label: "Oslob", tag: "Municipality" },
  { slug: "badian", label: "Badian", tag: "Municipality" },
  { slug: "carcar-city", label: "City of Carcar", tag: "Component City" },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Find Something You Like",
    description:
      "Search by category, time of day, or any city and town in Cebu.",
  },
  {
    step: "02",
    title: "Compare Your Options",
    description:
      "Check prices, package inclusions, and details side by side with no guesswork.",
  },
  {
    step: "03",
    title: "Explore and Enjoy",
    description:
      "Go with confidence using clear, verified information from reliable sources.",
  },
];

export default function HomePage() {
  const hucCount = CEBU_LGUS.filter((l) => l.type === "highly_urbanized_city").length;
  const componentCityCount = CEBU_LGUS.filter((l) => l.type === "component_city").length;
  const municipalityCount = CEBU_LGUS.filter((l) => l.type === "municipality").length;

  return (
    <div>
      {/* Editorial Split Hero Section — Ocean Teal */}
      <section className="relative bg-ocean text-cream">
        <div className="mx-auto max-w-6xl px-4 pt-10 pb-20 sm:px-6 sm:pt-14 sm:pb-24 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Left: Editorial Copy */}
            <div className="animate-fade-up lg:col-span-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-ocean-border bg-ocean-soft px-3.5 py-1 text-xs font-medium text-cream">
                <span className="h-1.5 w-1.5 rounded-full bg-coral" aria-hidden="true" />
                Starting in Cebu · Philippine Island Discovery
              </p>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.12]">
                Discover More.{" "}
                <span className="text-gold">Spend Smarter.</span>
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/85 sm:text-lg">
                Find great places, exciting activities, local events, and worthwhile
                experiences across Cebu and the Philippines.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/explore"
                  className="btn-press rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ocean hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Start Exploring
                </Link>
                <a
                  href="#categories"
                  className="btn-press rounded-xl border border-ocean-border bg-ocean-soft px-5 py-3 text-sm font-semibold text-cream hover:bg-ocean-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Browse Categories
                </a>
              </div>
            </div>

            {/* Right: Layered Cebu Editorial Photography */}
            <div className="animate-fade-up animate-delay-100 lg:col-span-6">
              <Link
                href="/explore"
                className="group relative block overflow-hidden rounded-3xl border border-ocean-border bg-ocean-soft shadow-xl transition-all duration-300 ease-out hover:-translate-y-1 hover:border-gold/50 hover:shadow-2xl hover:shadow-ocean-deep/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <div className="relative aspect-4/3 w-full overflow-hidden">
                  <img
                    src="/images/hero-cebu.jpg"
                    alt="Scenic turquoise Cebu coastline and traditional outrigger boats at golden hour"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                  {/* Subtle warm golden-hour gradient overlay on hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ocean-deep/50 via-transparent to-gold/10 opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none"
                  />
                  {/* Floating explore cue that glides in on hover/focus */}
                  <span className="pointer-events-none absolute top-3.5 right-3.5 inline-flex translate-y-1 items-center gap-1 rounded-full bg-ocean/85 px-3 py-1.5 text-xs font-semibold text-cream opacity-0 backdrop-blur-xs transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none">
                    Explore Cebu &rarr;
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-ocean-border/80 bg-ocean/95 px-4 py-3 transition-colors duration-300 group-hover:bg-ocean">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Cebu, Philippines
                    </p>
                    <p className="text-[11px] text-seaglass">
                      {hucCount} Highly Urbanized Cities · {componentCityCount} Component Cities ·{" "}
                      {municipalityCount} Municipalities
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-ocean transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none">
                    53 LGUs
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Elevated Multi-Field Search Bar overlapping Hero & Island Cream Canvas */}
      <div className="animate-fade-up animate-delay-200 relative z-10 mx-auto -mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <HeroSearchBar />
      </div>

      {/* Visual Discovery Categories */}
      <section id="categories" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              Discovery Categories
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
              What Are You Looking For?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest-secondary sm:text-base">
              Explore places and activities that match your interests.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-coral-text transition-colors hover:text-ocean"
          >
            View all in Explore &rarr;
          </Link>
        </div>

        {/* Mobile: horizontal app-style snap carousel | Tablet/Desktop: grid */}
        <div className="no-scrollbar -mx-4 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {FEATURED_CATEGORIES.map((category) => (
            <div key={category.slug} className="w-[82vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none">
              <CategoryCard category={category} />
            </div>
          ))}
        </div>

        {/* Balanced 5-column grid on desktop (zero orphan pills), 2-col on tablet, 1-col on mobile */}
        <div className="mt-8 rounded-2xl border border-border-island bg-surface p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              More Ways to Explore (11 Total Categories)
            </p>
            <Link
              href="/explore"
              className="text-xs font-semibold text-ocean transition-colors hover:text-coral-text"
            >
              See all &rarr;
            </Link>
          </div>
          <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {DISCOVERY_CATEGORIES.filter((c) => !c.featured).map((category) => (
              <Link
                key={category.slug}
                href={`/explore?category=${category.slug}`}
                className="group flex items-center justify-between gap-2 rounded-xl border border-border-island bg-cream px-3.5 py-2.5 text-xs font-semibold text-ocean transition-all hover:border-seaglass hover:bg-seaglass-soft hover:text-seaglass-text"
              >
                <span className="truncate">{category.shortName}</span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-forest-muted transition-transform group-hover:translate-x-0.5 group-hover:text-seaglass-text"
                >
                  &rarr;
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Discover by Time of Day (Asia/Manila) */}
      <RevealOnScroll>
        <DiscoverByTimeSection />
      </RevealOnScroll>

      {/* Discover Cebu by Location (53 LGUs) — Rich Editorial Bento */}
      <section id="coverage" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Ocean Teal Geographic Anchor Card */}
          <div className="flex flex-col justify-between rounded-3xl bg-ocean p-7 text-cream shadow-lg lg:col-span-5">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-ocean-border bg-ocean-soft px-3 py-1 text-[11px] font-semibold tracking-wider text-gold uppercase">
                Cebu Destinations
              </p>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Explore Places Across Cebu
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/80">
                Discover destinations, activities, and local favorites across all 53 Cebu
                cities and towns — from Metro Cebu to northern islands and southern
                beaches.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-2.5 border-t border-ocean-border/70 pt-6">
              <div className="rounded-2xl bg-ocean-soft/90 p-3.5 text-center">
                <p className="text-2xl font-bold text-gold">{hucCount}</p>
                <p className="mt-1 text-[11px] font-medium text-cream/85">
                  Highly Urbanized
                </p>
              </div>
              <div className="rounded-2xl bg-ocean-soft/90 p-3.5 text-center">
                <p className="text-2xl font-bold text-gold">{componentCityCount}</p>
                <p className="mt-1 text-[11px] font-medium text-cream/85">
                  Component Cities
                </p>
              </div>
              <div className="rounded-2xl bg-ocean-soft/90 p-3.5 text-center">
                <p className="text-2xl font-bold text-gold">{municipalityCount}</p>
                <p className="mt-1 text-[11px] font-medium text-cream/85">
                  Municipalities
                </p>
              </div>
            </div>
          </div>

          {/* Right: Interactive Destination Cards — compact 2-col grid on phones & tablets */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {FEATURED_LGUS.map((lgu) => (
                <Link
                  key={lgu.slug}
                  href={`/explore?lgu=${lgu.slug}`}
                  className="group flex items-center justify-between gap-2 rounded-2xl border border-border-island bg-surface p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-seaglass hover:shadow-md active:scale-[0.99] motion-reduce:transition-none sm:px-4 sm:py-4"
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <span
                      aria-hidden="true"
                      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-seaglass-soft text-seaglass-text transition-colors group-hover:bg-ocean group-hover:text-gold sm:flex"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.7 7-11a7 7 0 10-14 0c0 5.3 7 11 7 11z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ocean group-hover:text-seaglass-text sm:text-sm">
                        {lgu.label}
                      </p>
                      <p className="truncate text-[11px] text-forest-muted sm:text-xs">
                        {lgu.tag}
                      </p>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-xs font-semibold text-forest-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-ocean sm:text-sm"
                  >
                    &rarr;
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-2xl border border-border-island bg-sand-subtle px-5 py-3.5">
              <p className="text-xs font-medium text-forest-secondary">
                Looking for another Cebu town or city?
              </p>
              <Link
                href="/explore"
                className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-soft"
              >
                Browse all 53 LGUs &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sample Listing Previews & Transparent Price Comparison */}
      <section
        id="sample-previews"
        className="border-y border-border-island bg-sand-subtle"
      >
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              Compare Experiences
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
              Clear Listings &amp; Transparent Package Prices
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest-secondary sm:text-base">
              Preview how curated Cebu listings and side-by-side activity packages will
              appear once our Cloudflare D1 database is populated with verified records.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-status-warning-border bg-status-warning-bg px-3 py-1 text-xs font-medium text-status-warning">
            Sample Previews Only
          </span>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {SAMPLE_LISTINGS.map((listing) => (
            <SampleListingCard key={listing.id} listing={listing} />
          ))}
        </div>
        </div>
      </section>

      {/* How SulitSpot Works — Editorial Connected Timeline */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              How It Works
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
              Built for Trustworthy Discovery
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest-secondary sm:text-base">
              No fake reviews, no inflated claims — just practical, structured discovery
              for Filipino consumers.
            </p>
          </div>

          <div className="relative mt-10 grid gap-6 md:grid-cols-3">
            {/* Subtle connecting hairline on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-9 right-12 left-12 hidden h-px bg-border-island md:block"
            />
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-border-island bg-surface p-6 shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-seaglass hover:shadow-md motion-reduce:transition-none"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ocean text-sm font-bold text-gold shadow-xs">
                    {item.step}
                  </span>
                  <span className="text-3xl font-bold tracking-tight text-sand select-none">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-ocean">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
      </section>

      {/* Final Call to Action */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-ocean px-6 py-10 text-center text-white sm:px-12 sm:py-14">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to explore Cebu the smarter way?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-cream/80 sm:text-base">
            Browse categories, filter across all 53 Cebu Local Government Units, and
            preview transparent package comparisons on SulitSpot PH.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-ocean transition-colors hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Open Explore Page
            </Link>
            <Link
              href="/listings/sample-island-hopping-package"
              className="rounded-xl border border-ocean-border bg-ocean-soft px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-ocean-border"
            >
              View Sample Price Comparison
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
