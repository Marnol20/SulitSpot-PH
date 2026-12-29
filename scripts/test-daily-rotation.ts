/**
 * Automated verification suite for SulitSpot PH Daily Content Rotation.
 * Tests all 10 required reliability, idempotency, timezone, and safety scenarios
 * using an in-memory D1 mock (no external network or paid services required).
 *
 * Run with: node --experimental-strip-types scripts/test-daily-rotation.ts
 */

import assert from "node:assert/strict";
import {
  getManilaDailyTheme,
  getCurrentManilaTimePeriod,
  selectFeaturedCandidates,
  runDailyRotation,
  previewDailyRotation,
  type RotationD1,
  type EligibleListingRow,
} from "../lib/daily-rotation-core.ts";

interface MockState {
  isEnabled: number;
  listings: EligibleListingRow[];
  dailyFeatured: Array<{
    rotation_date: string;
    section_key: string;
    listing_id: number;
    position: number;
    is_pinned: number;
  }>;
  exclusions: Set<number>;
  locks: Map<string, string>;
  runs: Array<{
    rotation_date: string;
    triggered_by: string;
    status: string;
    selected_count: number;
    error_message: string | null;
  }>;
  failOnQuery?: string;
}

function createMockD1(state: MockState): RotationD1 {
  return {
    prepare(query: string) {
      let params: unknown[] = [];
      const stmt = {
        bind(...values: unknown[]) {
          params = values;
          return stmt;
        },
        async first<T>() {
          if (state.failOnQuery && query.includes(state.failOnQuery)) {
            throw new Error(`Simulated DB error on ${state.failOnQuery}`);
          }
          if (query.includes("FROM rotation_settings")) {
            return { is_enabled: state.isEnabled } as T;
          }
          if (query.includes("FROM rotation_locks")) {
            const date = String(params[0]);
            const locked_at = state.locks.get(date);
            return (locked_at ? { locked_at } : null) as T;
          }
          return null;
        },
        async all<T>() {
          if (state.failOnQuery && query.includes(state.failOnQuery)) {
            throw new Error(`Simulated DB error on ${state.failOnQuery}`);
          }
          if (query.includes("FROM listings l")) {
            return { results: state.listings as T[] };
          }
          if (query.includes("FROM daily_featured") && query.includes("is_pinned = 1")) {
            const date = String(params[0]);
            const rows = state.dailyFeatured
              .filter((r) => r.rotation_date === date && r.is_pinned === 1)
              .map((r) => ({ listing_id: r.listing_id }));
            return { results: rows as T[] };
          }
          if (query.includes("FROM rotation_exclusions")) {
            return {
              results: Array.from(state.exclusions).map((listing_id) => ({ listing_id })) as T[],
            };
          }
          if (query.includes("FROM daily_featured") && query.includes("rotation_date <")) {
            const date = String(params[0]);
            const rows = state.dailyFeatured
              .filter((r) => r.rotation_date < date)
              .map((r) => ({ listing_id: r.listing_id }));
            return { results: rows as T[] };
          }
          return { results: [] as T[] };
        },
        async run() {
          if (state.failOnQuery && query.includes(state.failOnQuery)) {
            throw new Error(`Simulated DB error on ${state.failOnQuery}`);
          }
          if (query.includes("INSERT OR REPLACE INTO rotation_locks")) {
            state.locks.set(String(params[0]), String(params[1]));
          } else if (query.includes("DELETE FROM rotation_locks")) {
            state.locks.delete(String(params[0]));
          } else if (query.includes("DELETE FROM daily_featured")) {
            const date = String(params[0]);
            state.dailyFeatured = state.dailyFeatured.filter(
              (r) => !(r.rotation_date === date && r.is_pinned === 0)
            );
          } else if (query.includes("INSERT OR IGNORE INTO daily_featured")) {
            const [date, listingId, position] = params as [string, number, number];
            const exists = state.dailyFeatured.some(
              (r) => r.rotation_date === date && r.listing_id === listingId
            );
            if (!exists) {
              state.dailyFeatured.push({
                rotation_date: date,
                section_key: "todays_featured",
                listing_id: listingId,
                position,
                is_pinned: 0,
              });
            }
          } else if (query.includes("INSERT INTO rotation_runs")) {
            if (query.includes("'skipped'")) {
              state.runs.push({
                rotation_date: String(params[0]),
                triggered_by: query.includes("'cron'") ? "cron" : String(params[1]),
                status: "skipped",
                selected_count: 0,
                error_message: "Skipped",
              });
            } else if (query.includes("'failed'")) {
              state.runs.push({
                rotation_date: String(params[0]),
                triggered_by: String(params[1]),
                status: "failed",
                selected_count: 0,
                error_message: String(params[2]),
              });
            } else {
              state.runs.push({
                rotation_date: String(params[0]),
                triggered_by: String(params[1]),
                status: "success",
                selected_count: Number(params[2] ?? 0),
                error_message: null,
              });
            }
          }
          return { success: true };
        },
      };
      return stmt;
    },
  };
}

const SAMPLE_LISTINGS: EligibleListingRow[] = [
  { id: 1, name: "Larsian BBQ", category_slug: "food-and-dining", lgu_psgc_code: "0730600000", verification_status: "verified" },
  { id: 2, name: "Mactan Island Hopping", category_slug: "activities-and-adventures", lgu_psgc_code: "0731100000", verification_status: "verified" },
  { id: 3, name: "IT Park Night Market", category_slug: "happy-hours-and-nightlife", lgu_psgc_code: "0730600000", verification_status: "verified" },
  { id: 4, name: "Mandaue Heritage Walk", category_slug: "travel-and-experiences", lgu_psgc_code: "0731300000", verification_status: "verified" },
  { id: 5, name: "Moalboal Sardine Run", category_slug: "activities-and-adventures", lgu_psgc_code: "0702232000", verification_status: "verified" },
  { id: 6, name: "Badian Canyoneering", category_slug: "activities-and-adventures", lgu_psgc_code: "0702207000", verification_status: "unverified" },
  { id: 7, name: "Cebu Wellness Spa", category_slug: "wellness-and-lifestyle", lgu_psgc_code: "0730600000", verification_status: "verified" },
];

async function main() {
  // 1. Philippine timezone scheduling (16:05 UTC = 00:05 Asia/Manila next calendar day)
  const cronUtc = new Date("2026-12-29T16:05:00.000Z"); // 2026-12-30 00:05 PHT (Wednesday)
  const theme = getManilaDailyTheme(cronUtc);
  assert.equal(theme.rotationDate, "2026-12-30");
  assert.equal(theme.dayName, "Wednesday");
  assert.equal(getCurrentManilaTimePeriod(cronUtc), "late-night");
  console.log("PASS 1: Asia/Manila timezone & 12:05 AM PHT cron date mapping");

  // 2. Normal scheduled execution
  const state: MockState = {
    isEnabled: 1,
    listings: SAMPLE_LISTINGS,
    dailyFeatured: [],
    exclusions: new Set(),
    locks: new Map(),
    runs: [],
  };
  const db = createMockD1(state);
  const res1 = await runDailyRotation(db, "cron", cronUtc);
  assert.equal(res1.ok, true);
  assert.equal(res1.status, "success");
  assert.equal(res1.selectedCount, 6);
  assert.equal(state.dailyFeatured.length, 6);
  assert.equal(state.locks.size, 0, "Lock must be released after completion");
  console.log("PASS 2: Normal scheduled execution");

  // 3. Repeated execution on same date (idempotency & duplicate prevention)
  const res2 = await runDailyRotation(db, "cron", cronUtc);
  assert.equal(res2.ok, true);
  assert.equal(state.dailyFeatured.length, 6, "Must not duplicate featured rows");
  const uniqueIds = new Set(state.dailyFeatured.map((r) => r.listing_id));
  assert.equal(uniqueIds.size, 6, "All selected listing IDs must be unique");
  console.log("PASS 3: Repeated execution idempotency & duplicate prevention");

  // 4. Overlapping execution lock protection
  state.locks.set("2026-12-30", cronUtc.toISOString());
  const resOverlap = await runDailyRotation(db, "cron", cronUtc);
  assert.equal(resOverlap.status, "skipped");
  state.locks.clear();
  console.log("PASS 4: Overlapping execution lock prevention");

  // 5. Manually pinned content preservation & exclusion list
  state.dailyFeatured = [
    { rotation_date: "2026-12-30", section_key: "todays_featured", listing_id: 7, position: 0, is_pinned: 1 },
  ];
  state.exclusions.add(1);
  const resPinned = await runDailyRotation(db, "admin", cronUtc);
  assert.equal(resPinned.ok, true);
  assert.equal(resPinned.pinnedCount, 1);
  assert.ok(state.dailyFeatured.some((r) => r.listing_id === 7 && r.is_pinned === 1), "Pinned listing preserved");
  assert.ok(!state.dailyFeatured.some((r) => r.listing_id === 1), "Excluded listing skipped");
  console.log("PASS 5: Pinned content preservation & admin exclusion list");

  // 6. Missing or invalid listings filtered out
  const filtered = selectFeaturedCandidates({
    eligible: [
      { id: -1, category_slug: "food-and-dining", lgu_psgc_code: "0730600000", verification_status: "verified" },
      { id: 10, category_slug: "", lgu_psgc_code: "0730600000", verification_status: "verified" },
      { id: 11, category_slug: "food-and-dining", lgu_psgc_code: "0730600000", verification_status: "verified" },
      { id: 11, category_slug: "food-and-dining", lgu_psgc_code: "0730600000", verification_status: "verified" },
    ],
    pinnedIds: new Set(),
    excludedIds: new Set(),
    recentIds: new Set(),
    preferredCategories: ["food-and-dining"],
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 11);
  console.log("PASS 6: Invalid & duplicate listing records filtered");

  // 7. Insufficient eligible content (0 published listings)
  const emptyState: MockState = {
    isEnabled: 1,
    listings: [],
    dailyFeatured: [],
    exclusions: new Set(),
    locks: new Map(),
    runs: [],
  };
  const resEmpty = await runDailyRotation(createMockD1(emptyState), "cron", cronUtc);
  assert.equal(resEmpty.ok, true);
  assert.equal(resEmpty.selectedCount, 0);
  console.log("PASS 7: Insufficient eligible content safe fallback");

  // 8. Database failure handling preserves previous valid selections
  const prevCount = state.dailyFeatured.length;
  state.failOnQuery = "FROM listings l";
  const resFail = await runDailyRotation(db, "cron", cronUtc);
  assert.equal(resFail.ok, false);
  assert.equal(resFail.status, "failed");
  assert.equal(state.dailyFeatured.length, prevCount, "Previous selections must remain untouched");
  assert.equal(state.locks.size, 0, "Lock must be released even on error");
  state.failOnQuery = undefined;
  console.log("PASS 8: Database failure handling & previous selection preservation");

  // 9. Admin disabled toggle skips cron runs
  state.isEnabled = 0;
  const resDisabled = await runDailyRotation(db, "cron", cronUtc);
  assert.equal(resDisabled.status, "skipped");
  state.isEnabled = 1;
  console.log("PASS 9: Admin pause toggle skips cron execution");

  // 10. Preview mode does not mutate database
  const beforePreview = state.dailyFeatured.length;
  const preview = await previewDailyRotation(db, cronUtc);
  assert.equal(preview.items.length, 6);
  assert.equal(state.dailyFeatured.length, beforePreview);
  console.log("PASS 10: Admin preview mode (read-only)");

  console.log("\nALL 10 DAILY ROTATION TESTS PASSED!");
}

main().catch((err) => {
  console.error("TEST FAILED:", err);
  process.exit(1);
});
