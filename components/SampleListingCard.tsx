import Link from "next/link";
import type { SampleListing } from "@/lib/sample-listings";

export function SampleListingCard({ listing }: { listing: SampleListing }) {
  return (
    <Link
      href={`/listings/${listing.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
    >
      <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors group-hover:border-accent-600/50">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent-700">
              {listing.category}
            </span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              Sample Preview
            </span>
          </div>

          <h3 className="mt-3 text-base font-semibold text-navy-900 group-hover:text-accent-700">
            {listing.title}
          </h3>

          <p className="mt-1 text-xs font-medium text-slate-500">
            {listing.locationLabel} · {listing.lguType}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">{listing.summary}</p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-3">
          <p className="text-sm font-semibold text-navy-900">{listing.priceNote}</p>
          <p className="mt-1 text-xs text-slate-500">{listing.verificationLabel}</p>
        </div>
      </article>
    </Link>
  );
}
