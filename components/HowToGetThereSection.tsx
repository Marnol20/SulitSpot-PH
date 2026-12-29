"use client";

import { useState } from "react";
import {
  buildGoogleMapsUrls,
  formatFareRange,
  formatTravelTime,
  getTransportLabel,
  getVerificationBadge,
  type TransportationRoute,
} from "@/lib/transportation";

interface HowToGetThereSectionProps {
  destinationName: string;
  lguName: string;
  routes: TransportationRoute[];
}

export function HowToGetThereSection({
  destinationName,
  lguName,
  routes,
}: HowToGetThereSectionProps) {
  const startingPoints = Array.from(new Set(routes.map((r) => r.startingPoint)));
  const [selectedStart, setSelectedStart] = useState(startingPoints[0] ?? "");

  const matchingRoutes = routes.filter((r) => r.startingPoint === selectedStart);
  const [selectedRouteId, setSelectedRouteId] = useState<number>(
    matchingRoutes[0]?.id ?? routes[0]?.id ?? 0
  );

  const activeRoute =
    matchingRoutes.find((r) => r.id === selectedRouteId) ?? matchingRoutes[0] ?? null;

  const { destinationUrl } = buildGoogleMapsUrls({
    destinationName,
    lguName,
  });

  function handleSelectStart(start: string) {
    setSelectedStart(start);
    const first = routes.find((r) => r.startingPoint === start);
    if (first) setSelectedRouteId(first.id);
  }

  return (
    <section
      className="mt-8 border-t border-sand pt-7"
      aria-labelledby="how-to-get-there-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="how-to-get-there-heading"
            className="text-lg font-bold text-ocean sm:text-xl"
          >
            How to Get There
          </h2>
          <p className="mt-1 text-sm text-forest-secondary">
            Public, local, and private transportation options to {destinationName} in{" "}
            {lguName}, Cebu.
          </p>
        </div>
        <a
          href={activeRoute?.googleMapsUrl ?? destinationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-press inline-flex items-center gap-1.5 rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-light"
        >
          Open in Google Maps &rarr;
        </a>
      </div>

      {routes.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-border-island bg-sand-subtle p-5">
          <p className="text-sm font-semibold text-ocean">
            Transportation information not yet verified.
          </p>
          <p className="mt-1 text-xs text-forest-secondary">
            Commute routes and fares for {destinationName} are currently awaiting verification.
            You can still open the destination directly in Google Maps above.
          </p>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Starting Point Selector */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-forest-muted uppercase">
              1. Choose Your Starting Point
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {startingPoints.map((point) => (
                <button
                  key={point}
                  type="button"
                  onClick={() => handleSelectStart(point)}
                  className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedStart === point
                      ? "bg-ocean text-white"
                      : "border border-border-island bg-cream text-ocean hover:bg-sand-subtle"
                  }`}
                >
                  {point}
                </button>
              ))}
            </div>
          </div>

          {/* Transportation Type Selector */}
          <div>
            <p className="text-xs font-semibold tracking-wider text-forest-muted uppercase">
              2. Select Transportation Option
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {matchingRoutes.map((route) => (
                <button
                  key={route.id}
                  type="button"
                  onClick={() => setSelectedRouteId(route.id)}
                  className={`btn-press rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    activeRoute?.id === route.id
                      ? "bg-gold text-ocean"
                      : "border border-border-island bg-surface text-ocean hover:bg-sand-subtle"
                  }`}
                >
                  {getTransportLabel(route.transportationType)}
                  {route.routeName ? ` · ${route.routeName}` : ""}
                </button>
              ))}
            </div>
          </div>

          {/* Active Route Details Card */}
          {activeRoute && (
            <div className="rounded-2xl border border-border-island bg-cream p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-ocean">
                  {getTransportLabel(activeRoute.transportationType)}
                  {activeRoute.routeName ? ` — ${activeRoute.routeName}` : ""}
                </h3>
                {(() => {
                  const badge = getVerificationBadge(activeRoute.verificationStatus);
                  return (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        badge.tone === "verified"
                          ? "bg-seaglass-soft text-seaglass-text"
                          : badge.tone === "warning"
                            ? "bg-status-warning-bg text-status-warning"
                            : "bg-sand-subtle text-forest-secondary"
                      }`}
                    >
                      {badge.label}
                    </span>
                  );
                })()}
              </div>

              <dl className="mt-4 grid gap-3 border-y border-sand py-3.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-forest-muted uppercase">
                    Estimated Travel Time
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ocean">
                    {formatTravelTime(
                      activeRoute.estimatedMinTravelTime,
                      activeRoute.estimatedMaxTravelTime
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-forest-muted uppercase">
                    Estimated Fare
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ocean">
                    {formatFareRange(
                      activeRoute.estimatedMinFarePhp,
                      activeRoute.estimatedMaxFarePhp,
                      activeRoute.fareBasis
                    )}
                  </dd>
                </div>
                {activeRoute.boardingLocation && (
                  <div>
                    <dt className="font-semibold text-forest-muted uppercase">
                      Boarding Location
                    </dt>
                    <dd className="mt-0.5 text-forest-secondary">
                      {activeRoute.boardingLocation}
                    </dd>
                  </div>
                )}
                {activeRoute.dropOffLocation && (
                  <div>
                    <dt className="font-semibold text-forest-muted uppercase">
                      Drop-Off Point
                    </dt>
                    <dd className="mt-0.5 text-forest-secondary">
                      {activeRoute.dropOffLocation}
                    </dd>
                  </div>
                )}
              </dl>

              {activeRoute.directions.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold text-ocean">Step-by-Step Directions</p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-forest-secondary">
                    {activeRoute.directions.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {activeRoute.walkingDirections && activeRoute.walkingDirections.length > 0 && (
                <div className="mt-4 rounded-xl border border-sand bg-surface p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-ocean">
                      Final Walking Directions
                      {activeRoute.walkingDurationMin
                        ? ` (~${activeRoute.walkingDurationMin} min walk)`
                        : ""}
                    </p>
                    {activeRoute.walkingMapsUrl && (
                      <a
                        href={activeRoute.walkingMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-seaglass-text hover:underline"
                      >
                        Walking Map &rarr;
                      </a>
                    )}
                  </div>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-forest-secondary">
                    {activeRoute.walkingDirections.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-forest-muted">
                <span>
                  {activeRoute.lastVerifiedAt
                    ? `Last checked: ${activeRoute.lastVerifiedAt.slice(0, 10)}`
                    : "Awaiting administrator route verification"}
                </span>
                {activeRoute.googleMapsUrl && (
                  <a
                    href={activeRoute.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ocean hover:underline"
                  >
                    Directions from {activeRoute.startingPoint} &rarr;
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
