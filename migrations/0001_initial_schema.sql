-- SulitSpot PH — Initial Cloudflare D1 (SQLite) Schema
-- Migration: 0001_initial_schema.sql
-- Follows AGENTS.md Section 4 (PSA PSGC Geographic Hierarchy) and Section 6 (Data Accuracy).

PRAGMA foreign_keys = ON;

-- 1. Geographic Hierarchy (Philippine Statistics Authority PSGC)
-- Keeps geographic records separate from business, event, and activity listings.
-- Supports all 53 Cebu LGUs initially and nationwide Philippine expansion later.
CREATE TABLE IF NOT EXISTS locations (
  psgc_code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (
    type IN (
      'region',
      'province',
      'highly_urbanized_city',
      'component_city',
      'municipality',
      'barangay'
    )
  ),
  parent_psgc_code TEXT REFERENCES locations(psgc_code),
  region_code TEXT NOT NULL,
  province_code TEXT,
  latitude REAL,
  longitude REAL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_locations_type_active
  ON locations(type, is_active);

CREATE INDEX IF NOT EXISTS idx_locations_parent
  ON locations(parent_psgc_code);

-- 2. Discovery Categories
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 3. Curated Listings (Places, Activities, Experiences, Events, Wellness)
-- Monetary values are stored in integer centavos (PHP * 100) to avoid floating-point errors.
-- Coordinates and source_url are only populated when verified.
CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  lgu_psgc_code TEXT NOT NULL REFERENCES locations(psgc_code),
  barangay_psgc_code TEXT REFERENCES locations(psgc_code),
  description TEXT NOT NULL,
  address TEXT,
  latitude REAL,
  longitude REAL,
  price_min_centavos INTEGER,
  price_max_centavos INTEGER,
  official_url TEXT,
  booking_url TEXT,
  source_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (
    verification_status IN ('verified', 'unverified', 'needs_review')
  ),
  last_verified_at TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (
    status IN ('draft', 'published', 'expired', 'archived')
  ),
  is_sample INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_listings_status_category_lgu
  ON listings(status, category_id, lgu_psgc_code);

-- 4. Activity & Tour Packages (Transparent Price Comparison)
-- Clearly stores inclusions, exclusions, additional fees, provider, and validity.
CREATE TABLE IF NOT EXISTS activity_packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  provider_name TEXT NOT NULL,
  package_name TEXT NOT NULL,
  price_centavos INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'PHP',
  inclusions TEXT NOT NULL,
  exclusions TEXT,
  additional_fees TEXT,
  valid_until TEXT,
  source_url TEXT,
  last_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_activity_packages_listing
  ON activity_packages(listing_id);
