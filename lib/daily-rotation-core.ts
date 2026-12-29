/**
 * Core, runtime-agnostic Daily Content Rotation engine for SulitSpot PH.
 * Used by:
 * - worker/index.ts (Cloudflare Cron Trigger scheduled handler)
 * - lib/daily-rotation.ts (Next.js App Router & Admin API)
 * - scripts/test-daily-rotation.ts (Automated verification suite)
 */

export type TimePeriodId = "morning" | "noon" | "afternoon" | "evening" | "late-night";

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

export interface D1ListResult<T> {
  results: T[];
}

export interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface RotationD1 {
  prepare(query: string): D1Statement;
}

export interface EligibleListingRow {
  id: number;
  name?: string;
  category_slug: string;
  lgu_psgc_code: string;
  verification_status: string;
}

export interface RotationResult {
  ok: boolean;
  rotationDate: string;
  selectedCount: number;
  pinnedCount: number;
  status: "success" | "failed" | "skipped";
  message: string;
}

export interface RotationPreviewItem {
  id: number;
  name: string;
  categorySlug: string;
  lguPsgcCode: string;
  verificationStatus: string;
  isPinned: boolean;
  score: number;
}

/**
 * Pure selection algorithm used by both live rotation and admin preview.
 * - Excludes invalid IDs, excluded listings, and duplicate listing IDs.
 * - Preserves manually pinned listings first.
 * - Balances category and Cebu location diversity while prioritizing verified,
 *   fresh, and day-theme-relevant listings.
 */
export function selectFeaturedCandidates(params: {
  eligible: EligibleListingRow[];
  pinnedIds: Set<number>;
  excludedIds: Set<number>;
  recentIds: Set<number>;
  preferredCategories: string[];
  maxSlots?: number;
}): Array<EligibleListingRow & { isPinned: boolean; score: number }> {
  const {
    eligible,
    pinnedIds,
    excludedIds,
    recentIds,
    preferredCategories,
    maxSlots = 6,
  } = params;

  const seenIds = new Set<number>();
  const validRows = eligible.filter((row) => {
    if (!Number.isInteger(row.id) || row.id <= 0) return false;
    if (!row.category_slug || !row.lgu_psgc_code) return false;
    if (seenIds.has(row.id)) return false;
    seenIds.add(row.id);
    return true;
  });

  // 1. Always preserve pinned listings first (up to maxSlots)
  const pinnedPicked: Array<EligibleListingRow & { isPinned: boolean; score: number }> = [];
  const usedCategories = new Set<string>();
  const usedLocations = new Set<string>();

  for (const row of validRows) {
    if (pinnedPicked.length >= maxSlots) break;
    if (pinnedIds.has(row.id)) {
      pinnedPicked.push({ ...row, isPinned: true, score: 100 });
      usedCategories.add(row.category_slug);
      usedLocations.add(row.lgu_psgc_code);
    }
  }

  // 2. Score remaining non-pinned, non-excluded candidates
  const remaining = validRows
    .filter((row) => !pinnedIds.has(row.id) && !excludedIds.has(row.id))
    .map((row) => {
      let score = 0;
      if (row.verification_status === "verified") score += 4;
      if (preferredCategories.includes(row.category_slug)) score += 3;
      if (!recentIds.has(row.id)) score += 3;
      if (!usedLocations.has(row.lgu_psgc_code)) score += 1;
      return { ...row, isPinned: false, score };
    })
    .sort((a, b) => b.score - a.score || a.id - b.id);

  // 3. Pick with category & location diversity first, then fill remaining slots
  const autoPicked: Array<EligibleListingRow & { isPinned: boolean; score: number }> = [];
  const remainingSlots = Math.max(0, maxSlots - pinnedPicked.length);

  for (const candidate of remaining) {
    if (autoPicked.length >= remainingSlots) break;
    const isNewCategory = !usedCategories.has(candidate.category_slug);
    const isNewLocation = !usedLocations.has(candidate.lgu_psgc_code);
    if (isNewCategory || isNewLocation) {
      autoPicked.push(candidate);
      usedCategories.add(candidate.category_slug);
      usedLocations.add(candidate.lgu_psgc_code);
    }
  }

  if (autoPicked.length < remainingSlots) {
    const pickedIds = new Set(autoPicked.map((r) => r.id));
    for (const candidate of remaining) {
      if (autoPicked.length >= remainingSlots) break;
      if (!pickedIds.has(candidate.id)) {
        autoPicked.push(candidate);
        pickedIds.add(candidate.id);
      }
    }
  }

  return [...pinnedPicked, ...autoPicked];
}

/**
 * Previews what the next daily rotation will select without modifying D1.
 */
export async function previewDailyRotation(
  db: RotationD1,
  now: Date = new Date()
): Promise<{ theme: DailyTheme; items: RotationPreviewItem[] }> {
  const theme = getManilaDailyTheme(now);
  const { rotationDate } = theme;

  const eligibleRes = await db
    .prepare(
      `SELECT l.id, l.title AS name, c.slug AS category_slug, l.lgu_psgc_code, l.verification_status
       FROM listings l
       JOIN categories c ON c.id = l.category_id
       WHERE l.status = 'published'
       ORDER BY (l.verification_status = 'verified') DESC, l.updated_at DESC
       LIMIT 100`
    )
    .all<EligibleListingRow>();

  const pinnedRes = await db
    .prepare(
      `SELECT listing_id FROM daily_featured
       WHERE rotation_date = ? AND section_key = 'todays_featured' AND is_pinned = 1`
    )
    .bind(rotationDate)
    .all<{ listing_id: number }>();

  let excludedIds = new Set<number>();
  try {
    const excludedRes = await db
      .prepare("SELECT listing_id FROM rotation_exclusions")
      .all<{ listing_id: number }>();
    excludedIds = new Set(excludedRes.results.map((r) => r.listing_id));
  } catch {
    // Table may not exist yet in older local DBs
  }

  const recentRes = await db
    .prepare(
      `SELECT DISTINCT listing_id FROM daily_featured
       WHERE rotation_date < ?
       ORDER BY rotation_date DESC
       LIMIT 18`
    )
    .bind(rotationDate)
    .all<{ listing_id: number }>();

  const selected = selectFeaturedCandidates({
    eligible: eligibleRes.results,
    pinnedIds: new Set(pinnedRes.results.map((r) => r.listing_id)),
    excludedIds,
    recentIds: new Set(recentRes.results.map((r) => r.listing_id)),
    preferredCategories: theme.preferredCategories,
    maxSlots: 6,
  });

  return {
    theme,
    items: selected.map((row) => ({
      id: row.id,
      name: row.name ?? `Listing #${row.id}`,
      categorySlug: row.category_slug,
      lguPsgcCode: row.lgu_psgc_code,
      verificationStatus: row.verification_status,
      isPinned: row.isPinned,
      score: row.score,
    })),
  };
}

/**
 * Executes an idempotent, overlap-safe daily content rotation in Cloudflare D1.
 */
export async function runDailyRotation(
  db: RotationD1,
  triggeredBy: "cron" | "admin",
  now: Date = new Date()
): Promise<RotationResult> {
  const theme = getManilaDailyTheme(now);
  const { rotationDate } = theme;
  let lockAcquired = false;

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
        pinnedCount: 0,
        status: "skipped",
        message: "Daily rotation is currently paused.",
      };
    }

    // Prevent overlapping runs for the same rotation date (auto-clears stale locks > 10m)
    try {
      const existingLock = await db
        .prepare("SELECT locked_at FROM rotation_locks WHERE rotation_date = ?")
        .bind(rotationDate)
        .first<{ locked_at: string }>();

      if (existingLock?.locked_at) {
        const lockAgeMs = now.getTime() - new Date(existingLock.locked_at).getTime();
        if (Number.isFinite(lockAgeMs) && lockAgeMs < 10 * 60 * 1000) {
          await db
            .prepare(
              "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count, error_message) VALUES (?, ?, 'skipped', 0, 'Overlapping rotation already in progress')"
            )
            .bind(rotationDate, triggeredBy)
            .run();
          return {
            ok: true,
            rotationDate,
            selectedCount: 0,
            pinnedCount: 0,
            status: "skipped",
            message: "A rotation for today is already in progress.",
          };
        }
      }

      await db
        .prepare(
          "INSERT OR REPLACE INTO rotation_locks (rotation_date, locked_at) VALUES (?, ?)"
        )
        .bind(rotationDate, now.toISOString())
        .run();
      lockAcquired = true;
    } catch {
      // Proceed safely if rotation_locks table is not yet migrated in a local env
    }

    // Auto-publish any scheduled draft listings whose publish_at date (Asia/Manila) is due
    try {
      await db
        .prepare(
          `UPDATE listings
           SET status = 'published',
               published_at = COALESCE(published_at, strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
               updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
           WHERE status = 'draft'
             AND publish_at IS NOT NULL
             AND publish_at <= ?
             AND length(trim(title)) >= 2
             AND length(trim(description)) >= 10`
        )
        .bind(rotationDate)
        .run();
    } catch {
      // Graceful fallback if publish_at / published_at columns are not yet migrated
    }

    const eligibleRes = await db
      .prepare(
        `SELECT l.id, l.title AS name, c.slug AS category_slug, l.lgu_psgc_code, l.verification_status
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
        pinnedCount: 0,
        status: "success",
        message: "No published listings in D1 yet — existing preview content preserved.",
      };
    }

    const pinnedRes = await db
      .prepare(
        `SELECT listing_id FROM daily_featured
         WHERE rotation_date = ? AND section_key = 'todays_featured' AND is_pinned = 1`
      )
      .bind(rotationDate)
      .all<{ listing_id: number }>();
    const pinnedIds = new Set(pinnedRes.results.map((r) => r.listing_id));

    let excludedIds = new Set<number>();
    try {
      const excludedRes = await db
        .prepare("SELECT listing_id FROM rotation_exclusions")
        .all<{ listing_id: number }>();
      excludedIds = new Set(excludedRes.results.map((r) => r.listing_id));
    } catch {
      // Graceful fallback if table not migrated yet
    }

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

    const selected = selectFeaturedCandidates({
      eligible,
      pinnedIds,
      excludedIds,
      recentIds,
      preferredCategories: theme.preferredCategories,
      maxSlots: 6,
    });

    const autoSelected = selected.filter((item) => !item.isPinned);

    // Idempotently replace today's non-pinned slots only after valid selection succeeds
    await db
      .prepare(
        "DELETE FROM daily_featured WHERE rotation_date = ? AND section_key = 'todays_featured' AND is_pinned = 0"
      )
      .bind(rotationDate)
      .run();

    for (let i = 0; i < autoSelected.length; i++) {
      await db
        .prepare(
          `INSERT OR IGNORE INTO daily_featured (rotation_date, section_key, listing_id, position, is_pinned)
           VALUES (?, 'todays_featured', ?, ?, 0)`
        )
        .bind(rotationDate, autoSelected[i].id, pinnedIds.size + i)
        .run();
    }

    await db
      .prepare(
        "INSERT INTO rotation_runs (rotation_date, triggered_by, status, selected_count) VALUES (?, ?, 'success', ?)"
      )
      .bind(rotationDate, triggeredBy, selected.length)
      .run();

    return {
      ok: true,
      rotationDate,
      selectedCount: selected.length,
      pinnedCount: pinnedIds.size,
      status: "success",
      message: `Rotated ${selected.length} featured listings for ${theme.dayName} (${rotationDate}).`,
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
      pinnedCount: 0,
      status: "failed",
      message: "Daily rotation failed; previous homepage selections were preserved.",
    };
  } finally {
    if (lockAcquired) {
      try {
        await db
          .prepare("DELETE FROM rotation_locks WHERE rotation_date = ?")
          .bind(rotationDate)
          .run();
      } catch {
        // Ignore lock cleanup error
      }
    }
  }
}
