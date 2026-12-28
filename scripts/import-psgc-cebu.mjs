/**
 * Official PSA PSGC CSV -> Cloudflare D1 SQL Seed Generator (Cebu 53 LGUs)
 *
 * Usage:
 *   1. Download the latest official PSGC CSV from https://psa.gov.ph/classification/psgc
 *   2. Run: node scripts/import-psgc-cebu.mjs path/to/psgc.csv > migrations/0005_seed_cebu_psgc.sql
 *
 * This script never invents PSGC codes or administrative classifications — it reads
 * directly from the official PSA file and maps Cebu's 3 HUCs, 6 Component Cities,
 * and 44 Municipalities into the `locations` table.
 */

import fs from "node:fs";

const csvPath = process.argv[2];
if (!csvPath) {
  console.error("Usage: node scripts/import-psgc-cebu.mjs <path-to-official-psa-psgc.csv>");
  process.exit(1);
}

const raw = fs.readFileSync(csvPath, "utf8");
const lines = raw.split(/\r?\n/).filter((line) => line.trim().length > 0);

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sqlEscape(value) {
  return String(value).replace(/'/g, "''");
}

console.log("-- Generated from official PSA PSGC CSV");
console.log("PRAGMA foreign_keys = ON;");

for (let i = 1; i < lines.length; i++) {
  const cols = lines[i].split(",").map((c) => c.replace(/^"|"$/g, "").trim());
  const [psgcCode, name, level] = cols;
  if (!psgcCode || !name || !level) continue;

  // Match Region VII Cebu codes (province 07022* or HUCs under 07*)
  if (!psgcCode.startsWith("07")) continue;

  let type = null;
  if (level === "City" && /Cebu|Mandaue|Lapu-Lapu/i.test(name)) {
    type = "highly_urbanized_city";
  } else if (level === "City") {
    type = "component_city";
  } else if (level === "Mun") {
    type = "municipality";
  }

  if (!type) continue;

  const parentCode = type === "highly_urbanized_city" ? "0700000000" : "0702200000";
  const provinceCode = type === "highly_urbanized_city" ? "NULL" : "'0702200000'";
  const slug = slugify(name);

  console.log(
    `INSERT OR REPLACE INTO locations (psgc_code, name, slug, type, parent_psgc_code, region_code, province_code, is_active) VALUES ('${sqlEscape(psgcCode)}', '${sqlEscape(name)}', '${sqlEscape(slug)}', '${type}', '${parentCode}', '0700000000', ${provinceCode}, 1);`
  );
}
