import Link from "next/link";
import type { SampleListing } from "@/lib/sample-listings";

export function SampleListingCard({ listing }: { listing: SampleListing }) {
  const coverImage = listing.imageSrc ?? "/images/hero-cebu.jpg";
  const coverAlt = listing.imageAlt ?? listing.title;

  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-island bg-surface shadow-xs transition-all duration-300 group-hover:-translate-y-1 group-hover:border-seaglass group-hover:shadow-lg motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        {/* Editorial Cover Photo with Floating Pills */}
        <div className="relative aspect-16/10 w-full overflow-hidden bg-sand">
          <img
            src={coverImage}
            alt={coverAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ocean-deep/55 via-transparent to-transparent"
          />
          <div className="absolute top-3 right-3 left-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-ocean shadow-xs backdrop-blur-xs">
              {listing.category}
            </span>
            <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-ocean shadow-xs">
              Sample
            </span>
          </div>
          <p className="absolute bottom-3 left-3 text-xs font-medium text-white drop-shadow-xs">
            {listing.locationLabel} · {listing.lguType}
          </p>
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="text-base font-semibold text-ocean transition-colors group-hover:text-seaglass-text">
              {listing.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
              {listing.summary}
            </p>
          </div>

          <div className="mt-5 flex items-end justify-between gap-2 border-t border-sand pt-3.5">
            <div>
              <p className="text-sm font-bold text-ocean">{listing.priceNote}</p>
              <p className="mt-0.5 text-[11px] text-forest-muted">
                {listing.verificationLabel}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-sm font-semibold text-seaglass-text transition-transform duration-200 group-hover:translate-x-1"
            >
              &rarr;
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
