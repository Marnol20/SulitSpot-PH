/**
 * Automated verification suite for SulitSpot PH "How to Get There" Transportation System.
 * Run with: node --experimental-strip-types scripts/test-transportation.ts
 */

import assert from "node:assert/strict";
import {
  buildGoogleMapsUrls,
  buildInitialHubRoutes,
  formatFareRange,
  formatTravelTime,
  getTransportLabel,
  getVerificationBadge,
} from "../lib/transportation.ts";

function main() {
  // 1. Google Maps URL generation (name + LGU fallback & coordinates)
  const urls = buildGoogleMapsUrls({
    destinationName: "La Vie Parisienne",
    lguName: "Cebu City",
    startingPoint: "SM City Cebu",
    dropOffLocation: "Gorordo Avenue",
    travelMode: "transit",
  });
  assert.ok(urls.destinationUrl.includes("google.com/maps/search"));
  assert.ok(urls.directionsUrl.includes("travelmode=transit"));
  assert.ok(urls.walkingUrl?.includes("travelmode=walking"));
  console.log("PASS 1: Google Maps destination, transit, and walking URL generation");

  // 2. Coordinates take priority when verified
  const coordUrls = buildGoogleMapsUrls({
    destinationName: "Magellan's Cross",
    lguName: "Cebu City",
    latitude: 10.2935,
    longitude: 123.9021,
  });
  assert.ok(coordUrls.destinationUrl.includes("10.2935%2C123.9021"));
  console.log("PASS 2: Verified coordinate URL priority");

  // 3. Honest missing fare & travel time messages
  assert.equal(formatFareRange(undefined, undefined), "Fare information not yet verified.");
  assert.equal(formatTravelTime(undefined, undefined), "Travel time not yet verified.");
  assert.equal(formatFareRange(15, 25, "per_person"), "₱15 – ₱25 (per person)");
  assert.equal(formatTravelTime(30, 45), "30 to 45 minutes");
  console.log("PASS 3: PHP fare & travel time formatting + honest unverified fallbacks");

  // 4. Hub route generator marks routes pending_verification (never invents fares/jeepney numbers)
  const hubRoutes = buildInitialHubRoutes({
    destinationName: "Tops Lookout Cebu",
    lguName: "Cebu City",
  });
  assert.equal(hubRoutes.length, 3);
  assert.ok(hubRoutes.every((r) => r.verificationStatus === "pending_verification"));
  assert.ok(hubRoutes.every((r) => r.estimatedMinFarePhp === undefined));
  assert.ok(hubRoutes.every((r) => Boolean(r.googleMapsUrl)));
  console.log("PASS 4: Safe hub route scaffolding without fabricated fares or jeepney numbers");

  // 5. Labels & verification badges
  assert.equal(getTransportLabel("modern_jeepney"), "Modern Jeepney");
  assert.equal(getVerificationBadge("verified").label, "Verified Route");
  assert.equal(getVerificationBadge("estimated").label, "Estimated");
  console.log("PASS 5: Transportation labels & verification badges");

  console.log("\nALL 5 TRANSPORTATION TESTS PASSED!");
}

main();
