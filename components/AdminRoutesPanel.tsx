"use client";

import { useEffect, useState } from "react";
import {
  CEBU_STARTING_POINTS,
  TRANSPORTATION_OPTIONS,
  formatFareRange,
  formatTravelTime,
  getTransportLabel,
  type TransportationRoute,
  type TransportVerificationStatus,
} from "@/lib/transportation";

interface AdminRoutesPanelProps {
  listingId: number;
  listingTitle: string;
}

export function AdminRoutesPanel({ listingId, listingTitle }: AdminRoutesPanelProps) {
  const [routes, setRoutes] = useState<TransportationRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Add route form state
  const [startingPoint, setStartingPoint] = useState<string>(CEBU_STARTING_POINTS[0]);
  const [transportationType, setTransportationType] = useState<string>("modern_jeepney");
  const [routeName, setRouteName] = useState("");
  const [boardingLocation, setBoardingLocation] = useState("");
  const [dropOffLocation, setDropOffLocation] = useState("");
  const [directionsText, setDirectionsText] = useState("");
  const [walkingText, setWalkingText] = useState("");
  const [minTime, setMinTime] = useState("");
  const [maxTime, setMaxTime] = useState("");
  const [minFare, setMinFare] = useState("");
  const [maxFare, setMaxFare] = useState("");
  const [fareBasis, setFareBasis] = useState("per_person");
  const [verificationStatus, setVerificationStatus] =
    useState<TransportVerificationStatus>("verified");

  async function loadRoutes() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/transportation?listingId=${listingId}`);
      const data = (await res.json()) as { routes?: TransportationRoute[] };
      setRoutes(data.routes ?? []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadRoutes();
  }, [listingId]);

  async function handleAutoGenerate() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/transportation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "auto_generate",
          listingId,
        }),
      });
      const data = (await res.json()) as { message?: string };
      setMessage(data.message ?? "Generated starter hub routes.");
      await loadRoutes();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddRoute() {
    setSaving(true);
    setMessage(null);
    try {
      const directions = directionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const walkingDirections = walkingText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/transportation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          startingPoint,
          transportationType,
          routeName: routeName || undefined,
          boardingLocation: boardingLocation || undefined,
          dropOffLocation: dropOffLocation || undefined,
          directions,
          walkingDirections,
          estimatedMinTravelTime: minTime ? Number(minTime) : undefined,
          estimatedMaxTravelTime: maxTime ? Number(maxTime) : undefined,
          estimatedMinFarePhp: minFare ? Number(minFare) : undefined,
          estimatedMaxFarePhp: maxFare ? Number(maxFare) : undefined,
          fareBasis,
          verificationStatus,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      setMessage(data.message ?? (data.ok ? "Route saved." : "Could not save route."));
      if (data.ok) {
        setRouteName("");
        setBoardingLocation("");
        setDropOffLocation("");
        setDirectionsText("");
        setWalkingText("");
        setMinTime("");
        setMaxTime("");
        setMinFare("");
        setMaxFare("");
        await loadRoutes();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteRoute(id: number) {
    await fetch(`/api/admin/transportation?id=${id}`, { method: "DELETE" });
    await loadRoutes();
  }

  return (
    <div className="mt-4 space-y-4 border-t border-sand pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-ocean">
            How to Get There — {listingTitle}
          </p>
          <p className="text-[11px] text-forest-muted">
            Add verified Cebu commute routes or auto-generate Google Maps hub links.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={handleAutoGenerate}
          className="btn-press rounded-lg bg-ocean px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-ocean-light disabled:opacity-60"
        >
          Auto-Generate Hub Routes
        </button>
      </div>

      {message && (
        <p className="rounded-lg bg-seaglass-soft px-3 py-1.5 text-[11px] font-medium text-seaglass-text">
          {message}
        </p>
      )}

      {/* Existing Routes */}
      {loading ? (
        <p className="text-xs text-forest-muted">Loading routes...</p>
      ) : routes.length === 0 ? (
        <p className="text-xs text-forest-muted">
          No routes yet. Click &ldquo;Auto-Generate Hub Routes&rdquo; or add a custom route below.
        </p>
      ) : (
        <div className="space-y-2">
          {routes.map((route) => (
            <div
              key={route.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-cream p-3 text-xs"
            >
              <div>
                <p className="font-semibold text-ocean">
                  From {route.startingPoint} · {getTransportLabel(route.transportationType)}
                  {route.routeName ? ` (${route.routeName})` : ""}
                </p>
                <p className="text-[11px] text-forest-muted">
                  {formatTravelTime(route.estimatedMinTravelTime, route.estimatedMaxTravelTime)} ·{" "}
                  {formatFareRange(
                    route.estimatedMinFarePhp,
                    route.estimatedMaxFarePhp,
                    route.fareBasis
                  )}{" "}
                  · {route.verificationStatus}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteRoute(route.id)}
                className="text-[11px] font-semibold text-coral-text hover:underline"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Route Form */}
      <div className="space-y-2.5 rounded-xl border border-border-island bg-cream p-3.5 text-xs">
        <p className="font-bold text-ocean">Add Transportation Route</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-semibold text-ocean">Starting Point</label>
            <select
              value={startingPoint}
              onChange={(e) => setStartingPoint(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
            >
              {CEBU_STARTING_POINTS.map((hub) => (
                <option key={hub} value={hub}>
                  {hub}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-ocean">
              Transportation Type
            </label>
            <select
              value={transportationType}
              onChange={(e) => setTransportationType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
            >
              {TRANSPORTATION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  [{opt.group}] {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <input
            type="text"
            value={routeName}
            onChange={(e) => setRouteName(e.target.value)}
            placeholder="Route # / Name (e.g. 04L)"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
          <input
            type="text"
            value={boardingLocation}
            onChange={(e) => setBoardingLocation(e.target.value)}
            placeholder="Boarding location"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
          <input
            type="text"
            value={dropOffLocation}
            onChange={(e) => setDropOffLocation(e.target.value)}
            placeholder="Drop-off point"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <input
            type="number"
            min={0}
            value={minTime}
            onChange={(e) => setMinTime(e.target.value)}
            placeholder="Min mins"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
          <input
            type="number"
            min={0}
            value={maxTime}
            onChange={(e) => setMaxTime(e.target.value)}
            placeholder="Max mins"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
          <input
            type="number"
            min={0}
            value={minFare}
            onChange={(e) => setMinFare(e.target.value)}
            placeholder="Min fare ₱"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
          <input
            type="number"
            min={0}
            value={maxFare}
            onChange={(e) => setMaxFare(e.target.value)}
            placeholder="Max fare ₱"
            className="rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
          />
        </div>

        <textarea
          rows={2}
          value={directionsText}
          onChange={(e) => setDirectionsText(e.target.value)}
          placeholder="Step-by-step directions (one step per line)"
          className="w-full rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
        />

        <textarea
          rows={2}
          value={walkingText}
          onChange={(e) => setWalkingText(e.target.value)}
          placeholder="Final walking directions from drop-off (optional, one step per line)"
          className="w-full rounded-lg border border-border-strong bg-surface px-2.5 py-1.5 text-xs text-forest"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <select
              value={fareBasis}
              onChange={(e) => setFareBasis(e.target.value)}
              className="rounded-lg border border-border-strong bg-surface px-2 py-1 text-[11px] text-forest"
            >
              <option value="per_person">Per person</option>
              <option value="per_vehicle">Per vehicle</option>
            </select>
            <select
              value={verificationStatus}
              onChange={(e) =>
                setVerificationStatus(e.target.value as TransportVerificationStatus)
              }
              className="rounded-lg border border-border-strong bg-surface px-2 py-1 text-[11px] text-forest"
            >
              <option value="verified">Verified</option>
              <option value="estimated">Estimated</option>
              <option value="pending_verification">Pending Verification</option>
            </select>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleAddRoute}
            className="btn-press rounded-lg bg-gold px-3.5 py-1.5 text-xs font-bold text-ocean hover:bg-gold-hover disabled:opacity-60"
          >
            {saving ? "Saving..." : "Add Route"}
          </button>
        </div>
      </div>
    </div>
  );
}
