import { SAMPLE_LISTINGS, type SampleListing, type SamplePackageOption } from "@/lib/sample-listings";
import type { BudgetTierId, TimePeriodId } from "@/lib/time-discovery";
import type { TransportationRoute, TransportVerificationStatus } from "@/lib/transportation";

/**
 * Minimal typed subset of the Cloudflare D1 binding interface used by SulitSpot PH.
 * Keeps queries strictly typed without requiring external ORM dependencies.
 */
interface D1Result<T> {
  results: T[];
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

interface ListingRow {
  id: number;
  slug: string;
  title: string;
  category_name: string;
  category_slug: string;
  lgu_name: string;
  lgu_slug: string;
  lgu_type: string;
  description: string;
  price_min_centavos: number | null;
  price_max_centavos: number | null;
  image_url: string | null;
  verification_status: string;
  is_sample: number;
}

interface PackageRow {
  provider_name: string;
  package_name: string;
  price_centavos: number;
  currency: string;
  inclusions: string;
  exclusions: string | null;
}

export interface ListingQueryResult {
  listings: SampleListing[];
  source: "d1" | "sample-fallback";
}

export interface ListingDetailResult {
  listing: SampleListing | null;
  source: "d1" | "sample-fallback";
}

function formatLguType(type: string): SampleListing["lguType"] {
  if (type === "highly_urbanized_city") return "Highly Urbanized City";
  if (type === "component_city") return "Component City";
  return "Municipality";
}

function formatPriceRange(minCentavos: number | null, maxCentavos: number | null): string {
  if (minCentavos === null && maxCentavos === null) {
    return "Price not yet listed";
  }
  const formatPhp = (centavos: number) =>
    `₱${Math.round(centavos / 100).toLocaleString("en-PH")}`;

  if (minCentavos !== null && maxCentavos !== null && minCentavos !== maxCentavos) {
    return `${formatPhp(minCentavos)} – ${formatPhp(maxCentavos)}`;
  }
  return formatPhp(minCentavos ?? maxCentavos ?? 0);
}

/**
 * Safely resolves the Cloudflare Workers D1 `DB` binding when running on Workers.
 * Returns null if the binding is not yet configured in cloudflare.config.ts.
 */
async function getD1Binding(): Promise<D1Database | null> {
  try {
    const cfWorkers = await import("cloudflare:workers");
    const workerEnv = cfWorkers.env as Record<string, unknown> | undefined;
    const db = workerEnv?.DB as D1Database | undefined;
    return db && typeof db.prepare === "function" ? db : null;
  } catch {
    return null;
  }
}

function filterFallbackListings(filters: {
  query?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  timePeriod?: TimePeriodId;
  lguSlug?: string;
  budgetTier?: BudgetTierId;
}): SampleListing[] {
  const normalizedQuery = (filters.query ?? "").trim().toLowerCase();

  return SAMPLE_LISTINGS.filter((item) => {
    if (filters.categorySlug && item.categorySlug !== filters.categorySlug) return false;
    if (filters.subcategorySlug && item.subcategorySlug !== filters.subcategorySlug) {
      return false;
    }
    if (filters.timePeriod && !item.timePeriods.includes(filters.timePeriod)) {
      return false;
    }
    if (filters.lguSlug && item.lguSlug !== filters.lguSlug) return false;
    if (filters.budgetTier && item.budgetTier !== filters.budgetTier) return false;
    if (normalizedQuery) {
      const haystack =
        `${item.title} ${item.category} ${item.locationLabel} ${item.summary}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) return false;
    }
    return true;
  });
}

/**
 * Queries published listings from Cloudflare D1 using parameterized SQL.
 * Falls back cleanly to static sample previews if D1 is not bound or not yet migrated.
 */
export async function getListings(filters: {
  query?: string;
  categorySlug?: string;
  subcategorySlug?: string;
  timePeriod?: TimePeriodId;
  lguSlug?: string;
  budgetTier?: BudgetTierId;
}): Promise<ListingQueryResult> {
  const db = await getD1Binding();
  if (!db) {
    return { listings: filterFallbackListings(filters), source: "sample-fallback" };
  }

  try {
    const conditions: string[] = ["l.status = 'published'"];
    const bindings: unknown[] = [];

    if (filters.categorySlug) {
      conditions.push("c.slug = ?");
      bindings.push(filters.categorySlug);
    }
    if (filters.lguSlug) {
      conditions.push("loc.slug = ?");
      bindings.push(filters.lguSlug);
    }
    if (filters.query?.trim()) {
      const like = `%${filters.query.trim()}%`;
      conditions.push("(l.title LIKE ? OR l.description LIKE ? OR loc.name LIKE ?)");
      bindings.push(like, like, like);
    }

    const sql = `
      SELECT
        l.id,
        l.slug,
        l.title,
        c.name AS category_name,
        c.slug AS category_slug,
        loc.name AS lgu_name,
        loc.slug AS lgu_slug,
        loc.type AS lgu_type,
        l.description,
        l.price_min_centavos,
        l.price_max_centavos,
        l.image_url,
        l.verification_status,
        l.is_sample
      FROM listings l
      JOIN categories c ON c.id = l.category_id
      JOIN locations loc ON loc.psgc_code = l.lgu_psgc_code
      WHERE ${conditions.join(" AND ")}
      ORDER BY l.updated_at DESC
      LIMIT 50
    `;

    const result = await db.prepare(sql).bind(...bindings).all<ListingRow>();
    const listings: SampleListing[] = result.results.map((row) => ({
      id: String(row.id),
      slug: row.slug,
      title: row.title,
      category: row.category_name,
      categorySlug: row.category_slug,
      locationLabel: row.lgu_name,
      lguSlug: row.lgu_slug,
      lguType: formatLguType(row.lgu_type),
      summary: row.description,
      image: row.image_url || undefined,
      priceNote: formatPriceRange(row.price_min_centavos, row.price_max_centavos),
      budgetTier: "300-500",
      timePeriods: ["morning", "noon", "afternoon", "evening"],
      verificationLabel:
        row.is_sample === 1
          ? "Demo preview · Not a real listing"
          : row.verification_status === "verified"
            ? "Verified listing"
            : "Unverified listing",
    }));

    return { listings, source: "d1" };
  } catch {
    // If migrations have not been applied to the bound D1 database yet, fall back safely
    return { listings: filterFallbackListings(filters), source: "sample-fallback" };
  }
}

/**
 * Queries a single published listing and its comparable activity packages by slug.
 */
export async function getListingBySlug(slug: string): Promise<ListingDetailResult> {
  const db = await getD1Binding();
  if (!db) {
    const match = SAMPLE_LISTINGS.find((item) => item.slug === slug) ?? null;
    return { listing: match, source: "sample-fallback" };
  }

  try {
    const row = await db
      .prepare(
        `
        SELECT
          l.id,
          l.slug,
          l.title,
          c.name AS category_name,
          c.slug AS category_slug,
          loc.name AS lgu_name,
          loc.slug AS lgu_slug,
          loc.type AS lgu_type,
          l.description,
          l.price_min_centavos,
          l.price_max_centavos,
          l.image_url,
          l.verification_status,
          l.is_sample
        FROM listings l
        JOIN categories c ON c.id = l.category_id
        JOIN locations loc ON loc.psgc_code = l.lgu_psgc_code
        WHERE l.slug = ? AND l.status = 'published'
        LIMIT 1
        `
      )
      .bind(slug)
      .first<ListingRow>();

    if (!row) {
      return { listing: null, source: "d1" };
    }

    const pkgResult = await db
      .prepare(
        `
        SELECT provider_name, package_name, price_centavos, currency, inclusions, exclusions
        FROM activity_packages
        WHERE listing_id = ?
        ORDER BY price_centavos ASC
        `
      )
      .bind(row.id)
      .all<PackageRow>();

    const samplePackages: SamplePackageOption[] = pkgResult.results.map((pkg) => ({
      providerName: pkg.provider_name,
      packageName: pkg.package_name,
      priceLabel: `${pkg.currency === "PHP" ? "₱" : `${pkg.currency} `}${Math.round(
        pkg.price_centavos / 100
      ).toLocaleString("en-PH")}`,
      inclusions: pkg.inclusions,
      exclusions: pkg.exclusions ?? "None listed",
    }));

    let transportationRoutes: TransportationRoute[] = [];
    try {
      const routeRes = await db
        .prepare(
          `SELECT * FROM transportation_routes
           WHERE listing_id = ?
           ORDER BY starting_point ASC, id ASC`
        )
        .bind(row.id)
        .all<Record<string, unknown>>();

      const parseArr = (raw: unknown): string[] => {
        if (typeof raw !== "string") return [];
        try {
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed.map(String) : [];
        } catch {
          return [];
        }
      };

      transportationRoutes = routeRes.results.map((r) => ({
        id: Number(r.id),
        listingId: Number(r.listing_id),
        startingPoint: String(r.starting_point),
        transportationType: String(r.transportation_type),
        routeName: (r.route_name as string | null) ?? undefined,
        boardingLocation: (r.boarding_location as string | null) ?? undefined,
        dropOffLocation: (r.drop_off_location as string | null) ?? undefined,
        transferPoints: parseArr(r.transfer_points_json),
        directions: parseArr(r.directions_json),
        walkingDistanceM:
          typeof r.walking_distance_m === "number" ? r.walking_distance_m : undefined,
        walkingDurationMin:
          typeof r.walking_duration_min === "number" ? r.walking_duration_min : undefined,
        walkingDirections: parseArr(r.walking_directions_json),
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
        verificationStatus:
          (r.verification_status as TransportVerificationStatus) ?? "pending_verification",
        isManuallyVerified: Number(r.is_manually_verified) === 1,
        adminNotes: (r.admin_notes as string | null) ?? undefined,
        lastVerifiedAt: (r.last_verified_at as string | null) ?? undefined,
      }));
    } catch {
      // Graceful fallback if transportation_routes table is not yet migrated
    }

    return {
      source: "d1",
      listing: {
        id: String(row.id),
        slug: row.slug,
        title: row.title,
        category: row.category_name,
        categorySlug: row.category_slug,
        locationLabel: row.lgu_name,
        lguSlug: row.lgu_slug,
        lguType: formatLguType(row.lgu_type),
        summary: row.description,
        image: row.image_url || undefined,
        priceNote: formatPriceRange(row.price_min_centavos, row.price_max_centavos),
        budgetTier: "300-500",
        timePeriods: ["morning", "noon", "afternoon", "evening"],
        verificationLabel:
          row.is_sample === 1
            ? "Demo preview · Not a real listing"
            : row.verification_status === "verified"
              ? "Verified listing"
              : "Unverified listing",
        samplePackages: samplePackages.length > 0 ? samplePackages : undefined,
        transportationRoutes,
      },
    };
  } catch {
    const match = SAMPLE_LISTINGS.find((item) => item.slug === slug) ?? null;
    return { listing: match, source: "sample-fallback" };
  }
}
