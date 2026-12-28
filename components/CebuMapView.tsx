"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { SampleListing } from "@/lib/sample-listings";

interface CebuMapViewProps {
  listings: SampleListing[];
  mapsApiKey: string | null;
}

/**
 * Interactive Google Maps discovery view with synchronized listing cards
 * and a mobile Map/List toggle. Displays a clean setup notice when
 * NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not yet configured.
 */
export function CebuMapView({ listings, mapsApiKey }: CebuMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(listings[0]?.id ?? "");
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [mapReady, setMapReady] = useState(false);

  const selectedListing = listings.find((item) => item.id === selectedId) ?? listings[0];

  useEffect(() => {
    if (!mapsApiKey || !mapContainerRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-sulitspot-gmaps="true"]'
    );

    const initMap = () => {
      const g = (window as unknown as { google?: { maps?: { Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown } } }).google;
      if (!g?.maps || !mapContainerRef.current) return;
      // Default view centered on Metro Cebu (general island center)
      new g.maps.Map(mapContainerRef.current, {
        center: { lat: 10.3157, lng: 123.8854 },
        zoom: 11,
        mapTypeControl: false,
        streetViewControl: false,
      });
      setMapReady(true);
    };

    if (existingScript) {
      initMap();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(mapsApiKey)}`;
    script.async = true;
    script.defer = true;
    script.dataset.sulitspotGmaps = "true";
    script.onload = initMap;
    document.head.appendChild(script);
  }, [mapsApiKey]);

  return (
    <div>
      {/* Mobile Map / List Toggle */}
      <div className="mb-4 flex rounded-xl border border-border-island bg-surface p-1 md:hidden">
        <button
          type="button"
          onClick={() => setMobileView("map")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileView === "map" ? "bg-ocean text-white" : "text-forest-secondary"
          }`}
        >
          Map View
        </button>
        <button
          type="button"
          onClick={() => setMobileView("list")}
          className={`flex-1 rounded-lg py-2 text-xs font-semibold transition-colors ${
            mobileView === "list" ? "bg-ocean text-white" : "text-forest-secondary"
          }`}
        >
          List View ({listings.length})
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Map Canvas */}
        <div
          className={`${mobileView === "map" ? "block" : "hidden"} md:block lg:col-span-7`}
        >
          <div className="relative h-[420px] overflow-hidden rounded-3xl border border-border-island bg-ocean-soft shadow-sm sm:h-[520px]">
            {mapsApiKey ? (
              <>
                <div ref={mapContainerRef} className="h-full w-full" />
                {!mapReady && (
                  <div className="absolute inset-0 flex items-center justify-center bg-ocean/85 text-sm font-medium text-cream">
                    Loading Cebu map...
                  </div>
                )}
              </>
            ) : (
              <div className="relative h-full w-full">
                <iframe
                  title={`Map of ${selectedListing?.locationLabel ?? "Cebu"}, Philippines`}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    `${selectedListing?.locationLabel ?? "Cebu City"}, Cebu, Philippines`
                  )}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2 rounded-xl bg-ocean/90 px-3.5 py-2 text-xs text-cream shadow-md backdrop-blur-xs">
                  <span className="truncate font-medium">
                    Showing: <strong className="text-gold">{selectedListing?.locationLabel ?? "Cebu City"}</strong>
                  </span>
                  <span className="shrink-0 text-[11px] text-seaglass">
                    Click any card to pan
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Synchronized Listing Cards */}
        <div
          className={`${mobileView === "list" ? "block" : "hidden"} space-y-3 md:block lg:col-span-5`}
        >
          {listings.map((item) => {
            const isSelected = selectedListing?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                  isSelected
                    ? "border-ocean bg-surface shadow-md"
                    : "border-border-island bg-surface/80 hover:border-seaglass"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral-text">
                      {item.category}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-ocean">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-seaglass-text">
                      {item.locationLabel} · {item.lguType}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-ocean">
                    Sample
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-forest-secondary">
                  {item.summary}
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-sand pt-2.5">
                  <p className="text-xs font-bold text-ocean">{item.priceNote}</p>
                  <Link
                    href={`/listings/${item.slug}`}
                    className="text-xs font-semibold text-seaglass-text hover:text-ocean"
                  >
                    View Details &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
