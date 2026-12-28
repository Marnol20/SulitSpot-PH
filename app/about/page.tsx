import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us — SulitSpot PH",
  description:
    "Learn about SulitSpot PH, our mission to help Filipino consumers discover worthwhile places, activities, and fair prices starting in Cebu.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        About SulitSpot PH
      </p>
      <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ocean sm:text-4xl">
        Helping Filipinos Discover More and Spend Smarter
      </h1>
      <p className="mt-4 text-base leading-relaxed text-forest-secondary">
        SulitSpot PH is an everything-discovery platform built for Filipino consumers,
        students, families, and travelers. We organize restaurants, cafes, island
        adventures, nightlife, local events, and transparent package prices in one easy,
        reliable place.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-island bg-surface p-6">
          <h2 className="text-base font-bold text-ocean">Starting in Cebu</h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
            Our initial coverage spans all 53 Cebu cities and towns — including Cebu City,
            Mandaue City, Lapu-Lapu City, 6 component cities, and 44 municipalities —
            before expanding nationwide across the Philippines.
          </p>
        </div>

        <div className="rounded-2xl border border-border-island bg-surface p-6">
          <h2 className="text-base font-bold text-ocean">Our Honesty Standard</h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
            We never invent business names, prices, reviews, or event schedules. Published
            listings are checked against reliable sources, and any sample previews or
            unverified submissions are clearly labeled.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          href="/explore"
          className="btn-press rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover"
        >
          Explore Places
        </Link>
        <Link
          href="/submit"
          className="btn-press rounded-xl border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ocean hover:bg-sand-subtle"
        >
          Suggest a Spot
        </Link>
      </div>
    </div>
  );
}
