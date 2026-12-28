import type { Metadata } from "next";
import Link from "next/link";
import { CebuMapView } from "@/components/CebuMapView";
import { getListings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Cebu Map Discovery — SulitSpot PH",
  description:
    "Explore places, activities, and events across Cebu on the SulitSpot PH interactive map.",
};

export default async function MapPage() {
  const { listings } = await getListings({});
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Map Discovery
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
            Explore Cebu on the Map
          </h1>
          <p className="mt-1.5 text-sm text-forest-secondary">
            Find places, activities, and events across Cebu — or use your current location
            to see what&apos;s nearby.
          </p>
        </div>
        <Link
          href="/submit"
          className="btn-press inline-flex w-fit items-center rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
        >
          Suggest a Spot &rarr;
        </Link>
      </div>

      <div className="mt-6">
        <CebuMapView listings={listings} mapsApiKey={mapsApiKey} />
      </div>
    </div>
  );
}
