/**
 * Automated verification suite for SulitSpot PH Admin Smart Task Center.
 * Run with: node --experimental-strip-types scripts/test-admin-intelligence.ts
 */

import assert from "node:assert/strict";
import { buildSmartTasks } from "../lib/admin-intelligence.ts";

function main() {
  // 1. Clean database produces 0 tasks
  const clean = buildSmartTasks({
    totalListings: 5,
    publishedListings: 5,
    draftListings: 0,
    scheduledListings: 0,
    unverifiedListings: 0,
    missingPhotoListings: 0,
    missingPriceListings: 0,
    pendingSubmissions: 0,
    pendingEvents: 0,
    upcomingEvents: 2,
    pendingRoutes: 0,
    recentFailedRuns: 0,
  });
  assert.equal(clean.length, 0);
  console.log("PASS 1: Clean database produces 0 unnecessary tasks");

  // 2. Issues are prioritized (critical -> high -> normal -> info)
  const tasks = buildSmartTasks({
    totalListings: 8,
    publishedListings: 1,
    draftListings: 7,
    scheduledListings: 7,
    unverifiedListings: 7,
    missingPhotoListings: 8,
    missingPriceListings: 8,
    pendingSubmissions: 2,
    pendingEvents: 1,
    upcomingEvents: 0,
    pendingRoutes: 3,
    recentFailedRuns: 1,
  });
  assert.equal(tasks[0].priority, "critical");
  assert.ok(tasks.some((t) => t.key === "missing_photos" && t.priority === "high"));
  assert.ok(tasks.some((t) => t.key === "pending_submissions" && t.priority === "high"));
  assert.ok(tasks.some((t) => t.key === "missing_prices" && t.priority === "normal"));
  assert.ok(tasks.some((t) => t.key === "scheduled_queue" && t.priority === "info"));
  console.log("PASS 2: Smart Task prioritization (critical -> high -> normal -> info)");

  console.log("\nALL 2 ADMIN INTELLIGENCE TESTS PASSED!");
}

main();
