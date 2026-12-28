import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SAMPLE_LISTINGS } from "@/lib/sample-listings";

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ListingDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const listing = SAMPLE_LISTINGS.find((item) => item.slug === slug);

  if (!listing) {
    return { title: "Listing Not Found — SulitSpot PH" };
  }

  return {
    title: `${listing.title} — SulitSpot PH`,
    description: listing.summary,
  };
}

export default async function ListingDetailPage({ params }: ListingDetailPageProps) {
  const { slug } = await params;
  const listing = SAMPLE_LISTINGS.find((item) => item.slug === slug);

  if (!listing) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-navy-900"
      >
        &larr; Back to Explore
      </Link>

      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <strong>Demo Preview:</strong> This page demonstrates the transparent listing
        detail and price comparison layout. It is not a real business, price, or event.
      </div>

      <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-semibold text-accent-700">
            {listing.category}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            {listing.locationLabel} · {listing.lguType}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {listing.title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {listing.summary}
        </p>

        <dl className="mt-6 grid gap-4 border-y border-slate-100 py-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Sample Price Info
            </dt>
            <dd className="mt-1 text-sm font-semibold text-navy-900">
              {listing.priceNote}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Location
            </dt>
            <dd className="mt-1 text-sm font-medium text-navy-900">
              {listing.locationLabel}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
              Verification Status
            </dt>
            <dd className="mt-1 text-sm font-medium text-amber-800">
              {listing.verificationLabel}
            </dd>
          </div>
        </dl>

        {listing.samplePackages && listing.samplePackages.length > 0 && (
          <section className="mt-7" aria-labelledby="package-comparison-heading">
            <h2
              id="package-comparison-heading"
              className="text-lg font-bold text-navy-900"
            >
              Sample Package Price Comparison
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Demonstrates how comparable packages will clearly disclose inclusions,
              exclusions, and provider information.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {listing.samplePackages.map((pkg) => (
                <div
                  key={pkg.packageName}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <p className="text-xs font-semibold text-accent-700">
                    {pkg.providerName}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-navy-900">
                    {pkg.packageName}
                  </h3>
                  <p className="mt-2 text-sm font-bold text-navy-900">
                    {pkg.priceLabel}
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                    <p>
                      <strong className="text-navy-900">Inclusions:</strong>{" "}
                      {pkg.inclusions}
                    </p>
                    <p>
                      <strong className="text-navy-900">Exclusions:</strong>{" "}
                      {pkg.exclusions}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
