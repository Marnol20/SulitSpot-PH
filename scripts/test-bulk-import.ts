/**
 * Automated verification suite for SulitSpot PH Bulk Upload System.
 * Run with: node --experimental-strip-types scripts/test-bulk-import.ts
 */

import assert from "node:assert/strict";
import {
  exportRowsToCsv,
  normalizeCategorySlug,
  normalizeCebuLguSlug,
  parseCsvText,
  validateBulkRecords,
  type ExistingListingSnapshot,
} from "../lib/bulk-import.ts";

function main() {
  // 1. CSV parsing + automatic column mapping
  const csv = `Name,Category,City or Town,Verified Description,Minimum Price,Maximum Price,Price Basis,Listing Photo,Source URL,Auto-Publish Date
"Magellan's Cross",Travel,Cebu City,"Historic landmark pavilion in downtown Cebu City.",0,0,entrance_fee,,https://www.cebucity.gov.ph,2026-12-30
"Bad Non-Cebu Place",Food,Manila,"Should be rejected because Manila is not in Cebu.",150,300,per_person,,,2026-12-31
"Single Price Spot",Activities,Moalboal,"Confirmed single entrance fee should fill both min and max.",200,,entrance_fee,https://example.com/photo.jpg,https://example.com,2027-01-01
"Invalid Price Range",Food,Mandaue City,"Min greater than max must fail validation.",500,100,per_person,,,2027-01-02`;

  const parsed = parseCsvText(csv);
  assert.equal(parsed.length, 4);
  assert.equal(parsed[0].title, "Magellan's Cross");
  console.log("PASS 1: CSV parsing & automatic column mapping");

  // 2. Category & Cebu-only location normalization
  assert.equal(normalizeCategorySlug("Food & Dining"), "food-and-dining");
  assert.equal(normalizeCebuLguSlug("Cebu City"), "cebu-city");
  assert.equal(normalizeCebuLguSlug("Lapu-Lapu"), "lapu-lapu-city");
  assert.equal(normalizeCebuLguSlug("Moalboal, Cebu"), "moalboal");
  assert.equal(normalizeCebuLguSlug("Manila"), "");
  assert.equal(normalizeCebuLguSlug("Davao City"), "");
  console.log("PASS 2: Cebu-only 53-LGU location validation");

  // 3. Full validation + duplicate detection + missing image handling
  const existing: ExistingListingSnapshot[] = [
    {
      id: 1,
      title: "Magellan's Cross",
      source_url: "https://www.cebucity.gov.ph",
      lgu_slug: "cebu-city",
    },
  ];

  const validated = validateBulkRecords(parsed, existing);

  // Row 1: Duplicate detected, missing photo allowed (needs_image)
  assert.equal(validated[0].errors.length, 0);
  assert.equal(validated[0].imageStatus, "needs_image");
  assert.ok(validated[0].duplicateMatch, "Must detect duplicate by name");
  assert.equal(validated[0].resolution, "skip");
  console.log("PASS 3: Duplicate detection & needs_image non-blocking behavior");

  // Row 2: Non-Cebu location rejected
  assert.ok(
    validated[1].errors.some((e) => e.includes("not a recognized Cebu city or municipality")),
    "Must reject non-Cebu location"
  );
  console.log("PASS 4: Non-Cebu location rejection");

  // Row 3: Single price populates both min and max + valid image URL
  assert.equal(validated[2].errors.length, 0);
  assert.equal(validated[2].priceMinPhp, 200);
  assert.equal(validated[2].priceMaxPhp, 200);
  assert.equal(validated[2].imageStatus, "available");
  assert.equal(validated[2].selected, true);
  console.log("PASS 5: Single-price normalization & valid image URL handling");

  // Row 4: Min > Max rejected
  assert.ok(
    validated[3].errors.some((e) => e.includes("Minimum price cannot be greater")),
    "Must reject min > max price"
  );
  console.log("PASS 6: Invalid price range rejection");

  // 7. Export rejected rows to CSV
  const rejectedCsv = exportRowsToCsv(validated.filter((r) => r.errors.length > 0));
  assert.ok(rejectedCsv.includes("Bad Non-Cebu Place"));
  assert.ok(rejectedCsv.includes("Invalid Price Range"));
  console.log("PASS 7: Rejected rows CSV export");

  console.log("\nALL 7 BULK UPLOAD TESTS PASSED!");
}

main();
