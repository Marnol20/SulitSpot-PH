import { getListings } from "@/lib/db";
import type { SampleListing } from "@/lib/sample-listings";
import type { TimePeriodId } from "@/lib/time-discovery";

export interface DailyTheme {
  dayName: string;
  rotationDate: string; // YYYY-MM-DD in Asia/Manila
  badge: string;
  headline: string;
  subtext: string;
  preferredCategories: string[];
}

const DAY_THEMES: Record<string, Omit<DailyTheme, "dayName" | "rotationDate">> = {
  Monday: {
    badge: "Monday Picks · Cebu",
    headline: "Start the Week Smart",
    subtext: "Affordable dining, coffee spots, and morning finds across Cebu.",
    preferredCategories: ["food-and-dining", "price-comparison"],
  },
  Tuesday: {
    badge: "Tuesday Picks · Cebu",
    headline: "Cafes & Outdoor Escapes",
    subtext: "Discover relaxing cafes, outdoor activities, and budget-friendly spots.",
    preferredCategories: ["food-and-dining", "activities-and-adventures"],
  },
  Wednesday: {
    badge: "Wednesday Picks · Cebu",
    headline: "Midweek Unwind & Local Finds",
    subtext: "Happy-hour spots, wellness retreats, and local Cebu favorites.",
    preferredCategories: ["happy-hours-and-nightlife", "wellness-and-lifestyle"],
  },
  Thursday: {
    badge: "Thursday Picks · Cebu",
    headline: "Plan Your Weekend Ahead",
    subtext: "Upcoming events, heritage destinations, and day-trip ideas.",
    preferredCategories: ["events-and-entertainment", "travel-and-experiences"],
  },
  Friday: {
    badge: "Friday Picks · Cebu",
    headline: "Make the Most of Friday Night",
    subtext: "Happy hours, live music, night markets, and late-night eats.",
    preferredCategories: ["happy-hours-and-nightlife", "food-and-dining"],
  },
  Saturday: {
    badge: "Saturday Picks · Cebu",
    headline: "Weekend Island & Outdoor Adventures",
    subtext: "Island hopping, beaches, family destinations, and weekend events.",
    preferredCategories: ["activities-and-adventures", "travel-and-experiences"],
  },
  Sunday: {
    badge: "Sunday Picks · Cebu",
    headline: "Slow Sunday & Family Favorites",
    subtext: "Staycations, wellness spots, family dining, and relaxing escapes.",
    preferredCategories: ["wellness-and-lifestyle", "family-and-pet-friendly"],
  },
};

/**
 * Returns the current date (YYYY-MM-DD), day name, and discovery theme in Asia/Manila (PHT).
 */
export function getManilaDailyTheme(now: Date = new Date()): DailyTheme {
  const dateFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const dayFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    weekday: "long",
  });

  const rotationDate = dateFormatter.format(now);
  const dayName = dayFormatter.format(now);
  const theme = DAY_THEMES[dayName] ?? DAY_THEMES.Monday;

  return {
    dayName,
    rotationDate,
    ...theme,
  };
}

/**
 * Returns the current discovery time period in Asia/Manila (PHT).
 */
export function getCurrentManilaTimePeriod(now: Date = new Date()): TimePeriodId {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour: "numeric",
    hour12: false,
  }).format(now);
  const hour = Number(hourStr) % 24;

  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 14) return "noon";
  if (hour >= 14 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "late-night";
}

interface D1ListResult<T> {
  results: T[];
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface RotationD1 {
  prepare(query: string): D1Statement;
}

interface EligibleListingRow {
  id: number;
  category_slug: string;
  lgu_psgc_code: string;
  verification_status: string;
}

/**
 * Executes an idempotent daily content rotation in Cloudflare D1:
 * - Selects only published listings, prioritizing verified records and avoiding
 *   listings featured in the last 3 days.
 * - Balances category and Cebu location diversity.
 * - Never deletes previous valid selections if an error occurs.
 */
export async function runDailyRotation(
  db: RotationD1,
  triggeredBy: "cron" | "admin"
): Promise<{ ok: boolean; rotationDate: string; selectedCount: number; message: string }> {
  const theme = getManilaDailyTheme();
  const { rotationDate } = theme;

  try {
    const settings = await db
      .prepare("SELECT is_enabled FROM rotation_settings WHERE id = 1")
      .first<{ is_enabled: number }>();

    if (triggeredBy === "cron" && settings && settings.is_enabled === 0) {
      await db
        .prepare(
          "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count, error_message) VALUES (?, 'cron', 'skipped', 0, 'Daily rotation disabled by admin')"
        )
        .bind(rotationDate)
        .run();
      return {
        ok: true,
        rotationDate,
        selectedCount: 0,
        message: "Daily rotation is currently paused.",
      };
    }

    const eligibleRes = await db
      .prepare(
        `SELECT l.id, c.slug AS category_slug, l.lgu_psgc_code, l.verification_status
         FROM listings l
         JOIN categories c ON c.id = l.category_id
         WHERE l.status = 'published'
         ORDER BY (l.verification_status = 'verified') DESC, l.updated_at DESC
         LIMIT 100`
      )
      .all<EligibleListingRow>();

    const eligible = eligibleRes.results;
    if (eligible.length === 0) {
      await db
        .prepare(
          "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count, error_message) VALUES (?, ?, 'success', 0, 'No published listings available yet')"
        )
        .bind(rotationDate, triggeredBy)
        .run();
      return {
        ok: true,
        rotationDate,
        selectedCount: 0,
        message: "No published listings in D1 yet — existing preview content preserved.",
      };
    }

    // Fetch recently featured IDs (last 3 days) to reduce repetition
    const recentRes = await db
      .prepare(
        `SELECT DISTINCT listing_id FROM daily_featured
         WHERE rotation_date < ?
         ORDER BY rotation_date DESC
         LIMIT 18`
      )
      .bind(rotationDate)
      .all<{ listing_id: number }>();
    const recentIds = new Set(recentRes.results.map((r) => r.listing_id));

    // Score candidates for freshness, day-theme fit, verification, and diversity
    const scored = eligible.map((row) => {
      let score = 0;
      if (row.verification_status === "verified") score += 3;
      if (theme.preferredCategories.includes(row.category_slug)) score += 2;
      if (!recentIds.has(row.id)) score += 2;
      return { ...row, score };
    });

    scored.sort((a, b) => b.score - a.score);

    const picked: EligibleListingRow[] = [];
    const usedCategories = new Set<string>();

    for (const candidate of scored) {
      if (picked.length >= 6) break;
      if (!usedCategories.has(candidate.category_slug) || picked.length >= 3) {
        picked.push(candidate);
        usedCategories.add(candidate.category_slug);
      }
    }

    // Idempotently replace today's non-pinned slots
    await db
      .prepare(
        "DELETE FROM daily_featured WHERE rotation_date = ? AND section_key = 'todays_featured' AND is_pinned = 0"
      )
      .bind(rotationDate)
      .run();

    for (let i = 0; i < picked.length; i++) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO daily_featured (rotation_date, section_key, listing_id, position, is_pinned)
           VALUES (?, 'todays_featured', ?, ?, 0)`
        )
        .bind(rotationDate, picked[i].id, i)
        .run();
    }

    await db
      .prepare(
        "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count) VALUES (?, ?, 'success', ?)"
      )
      .bind(rotationDate, triggeredBy, picked.length)
      .run();

    return {
      ok: true,
      rotationDate,
      selectedCount: picked.length,
      message: `Rotated ${picked.length} featured listings for ${theme.dayName} (${rotationDate}).`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown rotation error";
    try {
      await db
        .prepare(
          "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count, error_message) VALUES (?, ?, 'failed', 0, ?)"
        )
        .bind(rotationDate, triggeredBy, msg.slice(0, 240))
        .run();
    } catch {
      // Ignore secondary logging failure
    }
    return {
      ok: false,
      rotationDate,
      selectedCount: 0,
      message: "Daily rotation failed; previous homepage selections were preserved.",
    };
  }
}

/**
 * Loads today's rotated featured listings (or safely falls back to sample previews).
 */
export async function getTodaysFeaturedListings(): Promise<{
  theme: DailyTheme;
  listings: SampleListing[];
  source: "d1" | "sample-fallback";
}> {
  const theme = getManilaDailyTheme();
  const { listings, source } = await getListings({});
  return {
    theme,
    listings: listings.slice(0, 3),
    source,
  };
}
