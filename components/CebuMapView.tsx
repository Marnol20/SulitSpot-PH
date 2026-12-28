"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { FEATURED_CATEGORIES } from "@/lib/categories";
import type { SampleListing } from "@/lib/sample-listings";

interface CebuMapViewProps {
  listings: SampleListing[];
  mapsApiKey: string | null;
}

const QUICK_AREAS = [
  { slug: "", label: "All Cebu" },
  { slug: "cebu-city", label: "Cebu City" },
  { slug: "lapu-lapu-city", label: "Lapu-Lapu" },
  { slug: "mandaue-city", label: "Mandaue" },
  { slug: "moalboal", label: "Moalboal" },
  { slug: "bantayan", label: "Bantayan" },
  { slug: "oslob", label: "Oslob" },
  { slug: "badian", label: "Badian" },
];

/**
 * Custom SulitSpot PH Cebu Map Navigator:
 * - Quick Cebu destination chips + full 53 Cebu cities/towns selector
 * - Category filter pills
 * - Synchronized live map + one-tap "Get Directions" in Google Maps
 * - Mobile Map / List toggle
 */
export function CebuMapView({ listings, mapsApiKey }: CebuMapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedLguSlug, setSelectedLguSlug] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedId, setSelectedId] = useState<string>(listings[0]?.id ?? "");
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [mapReady, setMapReady] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (selectedLguSlug && item.lguSlug !== selectedLguSlug) return false;
      if (selectedCategory && item.categorySlug !== selectedCategory) return false;
      return true;
    });
  }, [listings, selectedLguSlug, selectedCategory]);

  const selectedListing =
    filteredListings.find((item) => item.id === selectedId) ?? filteredListings[0] ?? null;

  const selectedLguObj = CEBU_LGUS.find((l) => l.slug === selectedLguSlug);
  const activeMapQuery = selectedListing
    ? `${selectedListing.locationLabel}, Cebu, Philippines`
    : selectedLguObj
      ? `${selectedLguObj.name}, Cebu, Philippines`
      : "Cebu, Philippines";

  const activeAreaLabel = selectedListing
    ? selectedListing.locationLabel
    : selectedLguObj
      ? selectedLguObj.name
      : "Cebu, Philippines";

  const googleMapsDirectionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeMapQuery
  )}`;

  useEffect(() => {
    if (!mapsApiKey || !mapContainerRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-sulitspot-gmaps="true"]'
    );

    const initMap = () => {
      const g = (
        window as unknown as {
          google?: {
            maps?: {
              Map: new (el: HTMLElement, opts: Record<string, unknown>) => unknown;
            };
          };
        }
      ).google;
      if (!g?.maps || !mapContainerRef.current) return;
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
    <div className="space-y-4">
      {/* Custom SulitSpot PH Map Control Bar */}
      <div className="rounded-2xl border border-border-island bg-surface p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Quick Cebu Area Chips */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_AREAS.map((area) => {
              const active = selectedLguSlug === area.slug;
              return (
                <button
                  key={area.label}
                  type="button"
                  onClick={() => setSelectedLguSlug(area.slug)}
                  className={`btn-press shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-ocean text-white"
                      : "border border-border-island bg-cream text-ocean hover:border-seaglass hover:bg-seaglass-soft"
                  }`}
                >
                  {area.label}
                </button>
              );
            })}
          </div>

          {/* All 53 Cebu Cities & Towns Dropdown */}
          <div className="flex shrink-0 items-center gap-2">
            <label htmlFor="map-lgu-select" className="sr-only">
              Jump to any Cebu city or town
            </label>
            <select
              id="map-lgu-select"
              value={selectedLguSlug}
              onChange={(e) => setSelectedLguSlug(e.target.value)}
              className="w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean focus:border-ocean focus:bg-surface focus:outline-none lg:w-52"
            >
              <option value="">All 53 Cebu Cities &amp; Towns</option>
              {CEBU_LGUS.map((lgu) => (
                <option key={lgu.slug} value={lgu.slug}>
                  {lgu.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-sand pt-3">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`btn-press shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              selectedCategory === ""
                ? "bg-gold text-ocean"
                : "bg-sand-subtle text-forest-secondary hover:text-ocean"
            }`}
          >
            All Categories
          </button>
          {FEATURED_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(active ? "" : cat.slug)}
                className={`btn-press shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  active
                    ? "bg-gold text-ocean"
                    : "bg-sand-subtle text-forest-secondary hover:text-ocean"
                }`}
              >
                {cat.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Map / List Toggle */}
      <div className="flex rounded-xl border border-border-island bg-surface p-1 md:hidden">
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
          Places ({filteredListings.length})
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Map Canvas */}
        <div
          className={`${mobileView === "map" ? "block" : "hidden"} md:block lg:col-span-7`}
        >
          <div className="relative h-[440px] overflow-hidden rounded-3xl border border-border-island bg-ocean-soft shadow-sm sm:h-[540px]">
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
              <iframe
                key={activeMapQuery}
                title={`Map of ${activeAreaLabel}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  activeMapQuery
                )}&t=&z=${selectedLguSlug || selectedListing ? 13 : 10}&ie=UTF8&iwloc=&output=embed`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

            {/* Custom SulitSpot PH Floating Bottom Navigation Card */}
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ocean-border/60 bg-ocean/95 px-4 py-3 text-cream shadow-lg backdrop-blur-xs">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-seaglass uppercase">
                  Exploring on Map
                </p>
                <p className="truncate text-sm font-bold text-white">
                  {selectedListing ? selectedListing.title : activeAreaLabel}
                </p>
                <p className="truncate text-xs text-cream/80">{activeAreaLabel}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {selectedListing && (
                  <Link
                    href={`/listings/${selectedListing.slug}`}
                    className="btn-press rounded-xl border border-ocean-border bg-ocean-soft px-3 py-2 text-xs font-semibold text-cream hover:bg-ocean-border"
                  >
                    Details
                  </Link>
                )}
                <a
                  href={googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press rounded-xl bg-gold px-3.5 py-2 text-xs font-semibold text-ocean hover:bg-gold-hover"
                >
                  Get Directions &nearr;
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Synchronized Listing Cards */}
        <div
          className={`${mobileView === "list" ? "block" : "hidden"} space-y-3 md:block lg:col-span-5`}
        >
          {filteredListings.length > 0 ? (
            filteredListings.map((item) => {
              const isSelected = selectedListing?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedId(item.id);
                    setSelectedLguSlug(item.lguSlug);
                  }}
                  className={`cursor-pointer overflow-hidden rounded-2xl border transition-all ${
                    isSelected
                      ? "border-ocean bg-surface shadow-md ring-1 ring-ocean/20"
                      : "border-border-island bg-surface/85 hover:border-seaglass"
                  }`}
                >
                  <div className="flex gap-3 p-3.5">
                    {item.imageSrc && (
                      <img
                        src={item.imageSrc}
                        alt={item.imageAlt ?? item.title}
                        className="h-20 w-20 shrink-0 rounded-xl object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-semibold text-coral-text">
                          {item.category}
                        </span>
                        <span className="shrink-0 rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-bold text-ocean">
                          Sample
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate text-sm font-bold text-ocean">
                        {item.title}
                      </h3>
                      <p className="text-xs font-medium text-seaglass-text">
                        {item.locationLabel} · {item.lguType}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-ocean">
                          {item.priceNote}
                        </p>
                        <Link
                          href={`/listings/${item.slug}`}
                          onClick={(e) => e.stopPropagation()}
                          className="shrink-0 text-xs font-semibold text-seaglass-text hover:text-ocean"
                        >
                          View &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl border border-border-island bg-surface p-6 text-center">
              <p className="text-sm font-semibold text-ocean">
                No sample places in {activeAreaLabel} yet
              </p>
              <p className="mt-1.5 text-xs text-forest-secondary">
                The map is already centered on {activeAreaLabel} — you can still open
                directions or reset filters to see all sample spots.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLguSlug("");
                  setSelectedCategory("");
                }}
                className="btn-press mt-4 rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-soft"
              >
                Show All Cebu
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
