"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useDiscovery } from "@/components/DiscoveryProvider";
import { CEBU_LGUS } from "@/lib/cebu-lgus";
import { FEATURED_CATEGORIES } from "@/lib/categories";
import { BUDGET_TIERS, TIME_PERIODS } from "@/lib/time-discovery";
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
 * Connected SulitSpot PH Cebu Map Navigator:
 * - Prominent "Use My Current Location" (Browser Geolocation API with full error handling)
 * - Shared DiscoveryProvider state synchronized with SulitSpot AI
 * - Category, Budget, Time of Day, and 53-Cebu-LGU filters
 * - Live interactive map + one-tap Google Maps Directions
 */
export function CebuMapView({ listings, mapsApiKey }: CebuMapViewProps) {
  const discovery = useDiscovery();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mobileView, setMobileView] = useState<"map" | "list">("map");
  const [mapReady, setMapReady] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      if (discovery.lguSlug && item.lguSlug !== discovery.lguSlug) return false;
      if (discovery.categorySlug && item.categorySlug !== discovery.categorySlug) return false;
      if (discovery.budgetTier && item.budgetTier !== discovery.budgetTier) return false;
      if (
        discovery.timePeriod &&
        !item.timePeriods.includes(discovery.timePeriod as SampleListing["timePeriods"][number])
      ) {
        return false;
      }
      return true;
    });
  }, [
    listings,
    discovery.lguSlug,
    discovery.categorySlug,
    discovery.budgetTier,
    discovery.timePeriod,
  ]);

  const selectedListing =
    filteredListings.find((item) => item.slug === discovery.selectedListingSlug) ??
    filteredListings[0] ??
    null;

  const isGpsActive =
    discovery.locationSource === "gps" &&
    discovery.latitude !== null &&
    discovery.longitude !== null;

  const activeMapQuery = isGpsActive
    ? `${discovery.latitude},${discovery.longitude}`
    : selectedListing
      ? `${selectedListing.locationLabel}, Cebu, Philippines`
      : discovery.locationName
        ? `${discovery.locationName}, Cebu, Philippines`
        : "Cebu, Philippines";

  const activeAreaLabel = isGpsActive
    ? "Your Current Location (GPS)"
    : selectedListing
      ? selectedListing.locationLabel
      : discovery.locationName || "Cebu, Philippines";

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
        center:
          isGpsActive && discovery.latitude !== null && discovery.longitude !== null
            ? { lat: discovery.latitude, lng: discovery.longitude }
            : { lat: 10.3157, lng: 123.8854 },
        zoom: isGpsActive ? 14 : 11,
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
  }, [mapsApiKey, isGpsActive, discovery.latitude, discovery.longitude]);

  return (
    <div className="space-y-4">
      {/* Control Bar: Use My Current Location + 53 LGUs + Category/Budget/Time Filters */}
      <div className="rounded-2xl border border-border-island bg-surface p-3.5 shadow-xs sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Primary Location Action + Quick Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void discovery.requestCurrentLocation()}
              disabled={discovery.geoStatus === "requesting"}
              className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-gold px-3.5 py-2 text-xs font-bold text-ocean shadow-xs hover:bg-gold-hover disabled:opacity-70"
            >
              <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                <circle cx="12" cy="12" r="3" />
                <path strokeLinecap="round" d="M12 2v3m0 14v3M2 12h3m14 0h3" />
              </svg>
              <span>
                {discovery.geoStatus === "requesting"
                  ? "Locating..."
                  : "Use My Current Location"}
              </span>
            </button>

            {discovery.locationSource !== "none" && (
              <button
                type="button"
                onClick={discovery.clearLocation}
                className="btn-press inline-flex items-center gap-1 rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
              >
                <span>{discovery.locationName}</span>
                <span aria-hidden="true">&times;</span>
              </button>
            )}
          </div>

          {/* All 53 Cebu Cities & Towns + Budget + Time */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <select
              aria-label="Choose Cebu city or town"
              value={discovery.lguSlug}
              onChange={(e) => {
                const slug = e.target.value;
                const match = CEBU_LGUS.find((l) => l.slug === slug);
                discovery.setManualLocation(slug, match?.name ?? "");
              }}
              className="rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean focus:border-ocean focus:bg-surface focus:outline-none"
            >
              <option value="">All 53 Cebu Cities &amp; Towns</option>
              {CEBU_LGUS.map((lgu) => (
                <option key={lgu.slug} value={lgu.slug}>
                  {lgu.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by budget"
              value={discovery.budgetTier}
              onChange={(e) => discovery.setBudgetTier(e.target.value)}
              className="rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean focus:border-ocean focus:bg-surface focus:outline-none"
            >
              <option value="">Any Budget</option>
              {BUDGET_TIERS.map((tier) => (
                <option key={tier.id} value={tier.id}>
                  {tier.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by time of day"
              value={discovery.timePeriod}
              onChange={(e) => discovery.setTimePeriod(e.target.value)}
              className="rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean focus:border-ocean focus:bg-surface focus:outline-none"
            >
              <option value="">Any Time</option>
              {TIME_PERIODS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Geolocation Feedback Banner */}
        {discovery.geoMessage && (
          <p
            role="status"
            className={`mt-2.5 rounded-xl px-3 py-2 text-xs font-medium ${
              discovery.geoStatus === "granted"
                ? "bg-seaglass-soft text-seaglass-text"
                : "bg-status-warning-bg text-status-warning"
            }`}
          >
            {discovery.geoMessage}
          </p>
        )}

        {/* Quick Cebu Area Chips + Category Pills */}
        <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-sand pt-3">
          {QUICK_AREAS.map((area) => {
            const active = discovery.lguSlug === area.slug && !isGpsActive;
            return (
              <button
                key={area.label}
                type="button"
                onClick={() => discovery.setManualLocation(area.slug, area.label)}
                className={`btn-press shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  active
                    ? "bg-ocean text-white"
                    : "border border-border-island bg-cream text-ocean hover:border-seaglass"
                }`}
              >
                {area.label}
              </button>
            );
          })}
          <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-border-island" />
          <button
            type="button"
            onClick={() => discovery.setCategorySlug("")}
            className={`btn-press shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              discovery.categorySlug === ""
                ? "bg-gold text-ocean"
                : "bg-sand-subtle text-forest-secondary hover:text-ocean"
            }`}
          >
            All Categories
          </button>
          {FEATURED_CATEGORIES.map((cat) => {
            const active = discovery.categorySlug === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => discovery.setCategorySlug(active ? "" : cat.slug)}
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
                )}&t=&z=${isGpsActive ? 14 : discovery.lguSlug || selectedListing ? 13 : 10}&ie=UTF8&iwloc=&output=embed`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

            {/* Floating Ocean Teal Navigation Card */}
            <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ocean-border/60 bg-ocean/95 px-4 py-3 text-cream shadow-lg backdrop-blur-xs">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-wider text-seaglass uppercase">
                  {isGpsActive ? "GPS Location Active" : "Exploring on Map"}
                </p>
                <p className="truncate text-sm font-bold text-white">
                  {isGpsActive
                    ? "Your Current Location"
                    : selectedListing
                      ? selectedListing.title
                      : activeAreaLabel}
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
                  onClick={() =>
                    discovery.focusListingOnMap(item.slug, item.lguSlug, item.locationLabel)
                  }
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
              <p className="text-sm font-semibold text-ocean">No places found.</p>
              <p className="mt-1.5 text-xs text-forest-secondary">
                Try changing your location or removing some filters.
              </p>
              <button
                type="button"
                onClick={discovery.resetAllFilters}
                className="btn-press mt-4 rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-soft"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
