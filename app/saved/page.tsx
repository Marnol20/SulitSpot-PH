"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { readSavedSlugs } from "@/components/FavoriteButton";
import { SampleListingCard } from "@/components/SampleListingCard";
import { SAMPLE_LISTINGS } from "@/lib/sample-listings";

export default function SavedPage() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSlugs(readSavedSlugs());
  }, []);

  const savedListings = SAMPLE_LISTINGS.filter((item) => slugs.includes(item.slug));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Your Bookmarks
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
            Saved Places &amp; Activities
          </h1>
        </div>
        <Link
          href="/explore"
          className="text-xs font-semibold text-ocean hover:text-coral-text"
        >
          Explore more Cebu spots &rarr;
        </Link>
      </div>

      {savedListings.length > 0 ? (
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {savedListings.map((listing) => (
            <SampleListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-border-island bg-surface p-8 text-center">
          <h2 className="text-base font-semibold text-ocean">No saved spots yet.</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-forest-secondary">
            Tap &ldquo;Save Spot&rdquo; on any listing detail page to bookmark places and
            activities you want to visit in Cebu.
          </p>
          <Link
            href="/explore"
            className="btn-press mt-5 inline-flex rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover"
          >
            Explore Places
          </Link>
        </div>
      )}
    </div>
  );
}
