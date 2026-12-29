/**
 * Automated verification suite for:
 * - Part A: Cebu Corridor-Aware Route Intelligence
 * - Part B: Automated Cebu Event Lifecycle & Duplicate Detection
 *
 * Run with: node --experimental-strip-types scripts/test-route-and-events.ts
 */

import assert from "node:assert/strict";
import { buildInitialHubRoutes, resolveCebuCorridor } from "../lib/transportation.ts";
import { computeEventStatus, detectDuplicateEvent } from "../lib/events-engine.ts";

function main() {
  // 1. Different Cebu destinations map to distinct transport corridors
  assert.equal(resolveCebuCorridor("cebu-city"), "metro_cebu");
  assert.equal(resolveCebuCorridor("lapu-lapu-city"), "mactan_island");
  assert.equal(resolveCebuCorridor("moalboal"), "south_cebu");
  assert.equal(resolveCebuCorridor("danao-city"), "north_cebu");
  assert.equal(resolveCebuCorridor("bantayan"), "cebu_islands");
  console.log("PASS 1: Cebu 5-corridor geographic classification");

  // 2. Different destinations produce genuinely different hubs and transport modes
  const cebuCityRoutes = buildInitialHubRoutes({ destinationName: "IT Park", lguName: "Cebu City", lguSlug: "cebu-city" });
  const moalboalRoutes = buildInitialHubRoutes({ destinationName: "Panagsama Beach", lguName: "Moalboal", lguSlug: "moalboal" });
  const danaoRoutes = buildInitialHubRoutes({ destinationName: "Danao Boardwalk", lguName: "Danao City", lguSlug: "danao-city" });
  const bantayanRoutes = buildInitialHubRoutes({ destinationName: "Kota Beach", lguName: "Bantayan", lguSlug: "bantayan" });

  assert.ok(cebuCityRoutes.some((r) => r.transportationType === "modern_jeepney"));
  assert.ok(moalboalRoutes.some((r) => r.startingPoint === "Cebu South Bus Terminal" && r.transportationType === "ceres_bus"));
  assert.ok(danaoRoutes.some((r) => r.startingPoint === "Cebu North Bus Terminal" && r.transportationType === "ceres_bus"));
  assert.ok(bantayanRoutes.some((r) => r.transportationType === "ferry"));
  assert.notEqual(cebuCityRoutes[0].directions[0], moalboalRoutes[0].directions[0]);
  console.log("PASS 2: Distinct origin hubs & transport modes per Cebu corridor");

  // 3. Event lifecycle transitions + manual cancellation preservation
  assert.equal(
    computeEventStatus({ startDate: "2027-01-17", endDate: "2027-01-17", currentStatus: "upcoming", todayPht: "2026-12-29" }),
    "upcoming"
  );
  assert.equal(
    computeEventStatus({ startDate: "2026-12-29", endDate: "2026-12-30", currentStatus: "upcoming", todayPht: "2026-12-29" }),
    "ongoing"
  );
  assert.equal(
    computeEventStatus({ startDate: "2026-12-20", endDate: "2026-12-21", currentStatus: "upcoming", todayPht: "2026-12-29" }),
    "completed"
  );
  assert.equal(
    computeEventStatus({ startDate: "2026-12-29", endDate: "2026-12-29", currentStatus: "cancelled", todayPht: "2026-12-29" }),
    "cancelled"
  );
  console.log("PASS 3: Event lifecycle transitions & manual cancellation preservation");

  // 4. Duplicate & conflicting-date event detection
  const existing = [{ id: 10, title: "Sinulog Grand Parade", startDate: "2027-01-17", sourceUrl: "https://www.sinulogfoundationinc.com/" }];
  const exact = detectDuplicateEvent({ title: "Sinulog Grand Parade", startDate: "2027-01-17" }, existing);
  assert.equal(exact?.conflictType, "exact_duplicate");

  const conflict = detectDuplicateEvent({ title: "Sinulog Grand Parade", startDate: "2027-01-18" }, existing);
  assert.equal(conflict?.conflictType, "conflicting_date");
  console.log("PASS 4: Exact duplicate & conflicting-date event detection");

  console.log("\nALL 4 ROUTE INTELLIGENCE & EVENT DISCOVERY TESTS PASSED!");
}

main();
