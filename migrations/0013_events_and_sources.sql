-- SulitSpot PH — Automated Cebu Event Discovery & Source Registry
-- Migration: 0013_events_and_sources.sql
-- Stores official Cebu event sources and structured event records with
-- verification status, lifecycle status, and Asia/Manila scheduling.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS event_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL DEFAULT 'official_government',
  is_trusted INTEGER NOT NULL DEFAULT 1,
  is_active INTEGER NOT NULL DEFAULT 1,
  last_checked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO event_sources (name, source_url, source_type, is_trusted) VALUES
  ('Cebu Provincial Tourism Office — Festivals', 'https://tourism.cebu.gov.ph/festivals/', 'official_government', 1),
  ('Cebu Provincial Government', 'https://www.cebu.gov.ph/', 'official_government', 1),
  ('Sinulog Foundation Inc.', 'https://www.sinulogfoundationinc.com/', 'official_organizer', 1),
  ('Waterfront Cebu Events & Entertainment', 'https://www.waterfronthotels.com.ph/events_entertainment/', 'official_venue', 1);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category_slug TEXT NOT NULL,
  description TEXT NOT NULL,
  organizer TEXT,
  venue TEXT,
  lgu_psgc_code TEXT REFERENCES locations(psgc_code),
  address TEXT,
  latitude REAL,
  longitude REAL,
  start_date TEXT NOT NULL, -- YYYY-MM-DD in Asia/Manila
  end_date TEXT,            -- YYYY-MM-DD in Asia/Manila
  start_time TEXT,
  end_time TEXT,
  image_url TEXT,
  image_source_url TEXT,
  image_status TEXT NOT NULL DEFAULT 'needs_image',
  source_url TEXT NOT NULL,
  ticket_url TEXT,
  price_min_centavos INTEGER,
  price_max_centavos INTEGER,
  price_basis TEXT,
  is_free INTEGER NOT NULL DEFAULT 0,
  age_suitability TEXT,
  event_status TEXT NOT NULL DEFAULT 'upcoming'
    CHECK (event_status IN ('upcoming', 'ongoing', 'completed', 'postponed', 'cancelled')),
  verification_status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (verification_status IN ('verified', 'pending_review', 'unverified', 'outdated')),
  is_featured INTEGER NOT NULL DEFAULT 0,
  publish_at TEXT,
  last_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_events_dates_status
  ON events(event_status, start_date);

CREATE INDEX IF NOT EXISTS idx_events_lgu_category
  ON events(lgu_psgc_code, category_slug);
