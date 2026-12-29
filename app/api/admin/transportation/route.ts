import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import {
  buildGoogleMapsUrls,
  buildInitialHubRoutes,
  type TransportVerificationStatus,
} from "@/lib/transportation";

interface D1ListResult<T> {
  results: T[];
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

function parseJsonArray(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json({ ok: true, routes: [], dbConnected: false });
  }

  const url = new URL(request.url);
  const listingId = Number(url.searchParams.get("listingId"));
  if (!Number.isInteger(listingId) || listingId <= 0) {
    return NextResponse.json({ ok: false, message: "Valid listingId is required." }, { status: 400 });
  }

  try {
    const res = await db
      .prepare(
        `SELECT * FROM transportation_routes
         WHERE listing_id = ?
         ORDER BY starting_point ASC, id ASC`
      )
      .bind(listingId)
      .all<Record<string, unknown>>();

    const routes = res.results.map((r) => ({
      id: Number(r.id),
      listingId: Number(r.listing_id),
      startingPoint: String(r.starting_point),
      transportationType: String(r.transportation_type),
      routeName: (r.route_name as string | null) ?? undefined,
      boardingLocation: (r.boarding_location as string | null) ?? undefined,
      dropOffLocation: (r.drop_off_location as string | null) ?? undefined,
      transferPoints: parseJsonArray(r.transfer_points_json),
      directions: parseJsonArray(r.directions_json),
      walkingDistanceM: typeof r.walking_distance_m === "number" ? r.walking_distance_m : undefined,
      walkingDurationMin:
        typeof r.walking_duration_min === "number" ? r.walking_duration_min : undefined,
      walkingDirections: parseJsonArray(r.walking_directions_json),
      estimatedMinTravelTime:
        typeof r.estimated_min_travel_time === "number" ? r.estimated_min_travel_time : undefined,
      estimatedMaxTravelTime:
        typeof r.estimated_max_travel_time === "number" ? r.estimated_max_travel_time : undefined,
      estimatedMinFarePhp:
        typeof r.estimated_min_fare_centavos === "number"
          ? Math.round(r.estimated_min_fare_centavos / 100)
          : undefined,
      estimatedMaxFarePhp:
        typeof r.estimated_max_fare_centavos === "number"
          ? Math.round(r.estimated_max_fare_centavos / 100)
          : undefined,
      fareBasis: (r.fare_basis as string | null) ?? undefined,
      googleMapsUrl: (r.google_maps_url as string | null) ?? undefined,
      walkingMapsUrl: (r.walking_maps_url as string | null) ?? undefined,
      sourceUrl: (r.source_url as string | null) ?? undefined,
      verificationStatus: (r.verification_status as TransportVerificationStatus) ?? "pending_verification",
      isManuallyVerified: Number(r.is_manually_verified) === 1,
      adminNotes: (r.admin_notes as string | null) ?? undefined,
      lastVerifiedAt: (r.last_verified_at as string | null) ?? undefined,
    }));

    return NextResponse.json({ ok: true, routes, dbConnected: true });
  } catch {
    return NextResponse.json({ ok: true, routes: [], dbConnected: false });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json(
      { ok: false, message: "Cloudflare D1 is not bound yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: "auto_generate";
      listingId?: number;
      startingPoints?: string[];
      startingPoint?: string;
      transportationType?: string;
      routeName?: string;
      boardingLocation?: string;
      dropOffLocation?: string;
      transferPoints?: string[];
      directions?: string[];
      walkingDistanceM?: number;
      walkingDurationMin?: number;
      walkingDirections?: string[];
      estimatedMinTravelTime?: number;
      estimatedMaxTravelTime?: number;
      estimatedMinFarePhp?: number;
      estimatedMaxFarePhp?: number;
      fareBasis?: string;
      sourceUrl?: string;
      verificationStatus?: TransportVerificationStatus;
      adminNotes?: string;
    };

    const listingId = Number(body.listingId);
    if (!Number.isInteger(listingId) || listingId <= 0) {
      return NextResponse.json({ ok: false, message: "Valid listingId is required." }, { status: 400 });
    }

    const listingRow = await db
      .prepare(
        `SELECT l.title, loc.name AS lgu_name, loc.slug AS lgu_slug
         FROM listings l
         JOIN locations loc ON loc.psgc_code = l.lgu_psgc_code
         WHERE l.id = ? LIMIT 1`
      )
      .bind(listingId)
      .first<{ title: string; lgu_name: string; lgu_slug: string }>();

    if (!listingRow) {
      return NextResponse.json({ ok: false, message: "Listing not found." }, { status: 404 });
    }

    // Auto-generate corridor-aware Google Maps hub routes without overwriting manually verified routes
    if (body.action === "auto_generate") {
      const generated = buildInitialHubRoutes({
        destinationName: listingRow.title,
        lguName: listingRow.lgu_name,
        lguSlug: listingRow.lgu_slug,
        startingPoints: body.startingPoints,
      });

      let inserted = 0;
      for (const route of generated) {
        const existing = await db
          .prepare(
            `SELECT id, is_manually_verified FROM transportation_routes
             WHERE listing_id = ? AND starting_point = ? AND transportation_type = ?
             LIMIT 1`
          )
          .bind(listingId, route.startingPoint, route.transportationType)
          .first<{ id: number; is_manually_verified: number }>();

        if (existing) continue; // Preserve existing / manually verified routes

        await db
          .prepare(
            `INSERT INTO transportation_routes
              (listing_id, starting_point, transportation_type, boarding_location, directions_json, google_maps_url, verification_status, is_manually_verified)
             VALUES (?, ?, ?, ?, ?, ?, 'pending_verification', 0)`
          )
          .bind(
            listingId,
            route.startingPoint,
            route.transportationType,
            route.boardingLocation ?? null,
            JSON.stringify(route.directions),
            route.googleMapsUrl ?? null
          )
          .run();
        inserted++;
      }

      return NextResponse.json({
        ok: true,
        inserted,
        message:
          inserted > 0
            ? `Generated ${inserted} starter Cebu hub routes (pending verification).`
            : "Starter hub routes already exist for this listing.",
      });
    }

    const startingPoint = (body.startingPoint ?? "").trim();
    const transportationType = (body.transportationType ?? "").trim();
    if (!startingPoint || !transportationType) {
      return NextResponse.json(
        { ok: false, message: "Starting point and transportation type are required." },
        { status: 400 }
      );
    }

    const isTransit = [
      "traditional_jeepney",
      "modern_jeepney",
      "public_bus",
      "ceres_bus",
      "v_hire",
      "ferry",
    ].includes(transportationType);

    const { directionsUrl, walkingUrl } = buildGoogleMapsUrls({
      destinationName: listingRow.title,
      lguName: listingRow.lgu_name,
      startingPoint,
      dropOffLocation: body.dropOffLocation?.trim() || undefined,
      travelMode: isTransit ? "transit" : "driving",
    });

    const status: TransportVerificationStatus = body.verificationStatus ?? "pending_verification";
    const lastVerifiedAt = status === "verified" ? new Date().toISOString() : null;

    await db
      .prepare(
        `INSERT INTO transportation_routes
          (listing_id, starting_point, transportation_type, route_name, boarding_location, drop_off_location,
           transfer_points_json, directions_json, walking_distance_m, walking_duration_min, walking_directions_json,
           estimated_min_travel_time, estimated_max_travel_time, estimated_min_fare_centavos, estimated_max_fare_centavos,
           fare_basis, google_maps_url, walking_maps_url, source_url, verification_status, is_manually_verified, admin_notes, last_verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        listingId,
        startingPoint,
        transportationType,
        body.routeName?.trim() || null,
        body.boardingLocation?.trim() || null,
        body.dropOffLocation?.trim() || null,
        JSON.stringify(body.transferPoints ?? []),
        JSON.stringify(body.directions ?? []),
        typeof body.walkingDistanceM === "number" ? body.walkingDistanceM : null,
        typeof body.walkingDurationMin === "number" ? body.walkingDurationMin : null,
        JSON.stringify(body.walkingDirections ?? []),
        typeof body.estimatedMinTravelTime === "number" ? body.estimatedMinTravelTime : null,
        typeof body.estimatedMaxTravelTime === "number" ? body.estimatedMaxTravelTime : null,
        typeof body.estimatedMinFarePhp === "number" ? Math.round(body.estimatedMinFarePhp * 100) : null,
        typeof body.estimatedMaxFarePhp === "number" ? Math.round(body.estimatedMaxFarePhp * 100) : null,
        body.fareBasis?.trim() || null,
        directionsUrl,
        walkingUrl ?? null,
        body.sourceUrl?.trim() || null,
        status,
        status === "verified" ? 1 : 0,
        body.adminNotes?.trim() || null,
        lastVerifiedAt
      )
      .run();

    return NextResponse.json({ ok: true, message: "Transportation route added." });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to save transportation route." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json(
      { ok: false, message: "Cloudflare D1 is not bound yet." },
      { status: 503 }
    );
  }

  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, message: "Valid route id is required." }, { status: 400 });
  }

  await db.prepare("DELETE FROM transportation_routes WHERE id = ?").bind(id).run();
  return NextResponse.json({ ok: true });
}
