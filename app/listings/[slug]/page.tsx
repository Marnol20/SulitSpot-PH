import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/FavoriteButton";
import { HowToGetThereSection } from "@/components/HowToGetThereSection";
import { getListingBySlug } from "@/lib/db";

interface ListingDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ListingDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { listing } = await getListingBySlug(slug);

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
  const { listing, source } = await getListingBySlug(slug);

  if (!listing) {
    notFound();
  }

  const isSample = source === "sample-fallback";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest-secondary transition-colors hover:text-ocean"
      >
        &larr; Back to Explore
      </Link>

      {isSample && (
        <div className="mt-5 rounded-2xl border border-status-warning-border bg-status-warning-bg px-4 py-3 text-xs text-status-warning">
          <strong>Sample Preview:</strong> This is an example listing showing how place
          details and package prices appear. It is not a real business or event.
        </div>
      )}

      <article className="mt-6 overflow-hidden rounded-2xl border border-border-island bg-surface shadow-xs">
        {listing.image && (
          <div className="relative aspect-16/9 w-full overflow-hidden bg-sand sm:aspect-21/9">
            <img
              src={listing.image}
              alt={listing.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-coral-soft px-3 py-1 text-xs font-semibold text-coral-text">
              {listing.category}
            </span>
            <span className="rounded-full border border-seaglass-border bg-seaglass-soft px-3 py-1 text-xs font-medium text-seaglass-text">
              {listing.locationLabel} · {listing.lguType}
            </span>
          </div>
          <FavoriteButton slug={listing.slug} />
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
          {listing.title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-forest-secondary">
          {listing.summary}
        </p>

        <dl className="mt-6 grid gap-4 border-y border-sand py-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold tracking-wider text-forest-muted uppercase">
              {isSample ? "Sample Price Info" : "Price Info"}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ocean">
              {listing.priceNote}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-forest-muted uppercase">
              Location
            </dt>
            <dd className="mt-1 text-sm font-medium text-ocean">
              {listing.locationLabel}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wider text-forest-muted uppercase">
              Verification Status
            </dt>
            <dd
              className={`mt-1 text-sm font-medium ${
                isSample ? "text-status-warning" : "text-seaglass-text"
              }`}
            >
              {listing.verificationLabel}
            </dd>
          </div>
        </dl>

        {listing.samplePackages && listing.samplePackages.length > 0 && (
          <section className="mt-7" aria-labelledby="package-comparison-heading">
            <h2
              id="package-comparison-heading"
              className="text-lg font-bold text-ocean"
            >
              Sample Package Price Comparison
            </h2>
            <p className="mt-1 text-sm text-forest-secondary">
              Demonstrates how comparable packages will clearly disclose inclusions,
              exclusions, and provider information.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {listing.samplePackages.map((pkg) => (
                <div
                  key={pkg.packageName}
                  className="rounded-xl border border-border-island bg-sand-subtle p-4"
                >
                  <p className="text-xs font-semibold text-coral-text">
                    {pkg.providerName}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-ocean">
                    {pkg.packageName}
                  </h3>
                  <p className="mt-2 text-sm font-bold text-ocean">
                    {pkg.priceLabel}
                  </p>
                  <div className="mt-3 space-y-1.5 text-xs text-forest-secondary">
                    <p>
                      <strong className="text-ocean">Inclusions:</strong>{" "}
                      {pkg.inclusions}
                    </p>
                    <p>
                      <strong className="text-ocean">Exclusions:</strong>{" "}
                      {pkg.exclusions}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <HowToGetThereSection
          destinationName={listing.title}
          lguName={listing.locationLabel}
          routes={listing.transportationRoutes ?? []}
        />
        </div>
      </article>
    </div>
  );
}
