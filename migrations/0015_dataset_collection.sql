-- SulitSpot PH — Automated Dataset Collection & Discovery Pipeline
-- Migration: 0015_dataset_collection.sql
-- Adds registered Cebu data sources, discovery job logs, and a staging review
-- queue so discovered records are always validated and approved before live import.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS discovery_sources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  source_url TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL,
  dataset_category TEXT NOT NULL CHECK (dataset_category IN ('geographic', 'listings', 'events', 'routes')),
  collection_method TEXT NOT NULL DEFAULT 'official_feed',
  update_frequency TEXT NOT NULL DEFAULT 'daily',
  is_active INTEGER NOT NULL DEFAULT 1,
  terms_notes TEXT,
  last_collected_at TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO discovery_sources
  (name, source_url, source_type, dataset_category, collection_method, update_frequency, terms_notes)
VALUES
  ('PSA Philippine Standard Geographic Code (PSGC)', 'https://psa.gov.ph/classification/psgc', 'official_geographic', 'geographic', 'official_masterlist', 'quarterly', 'Official Philippine Statistics Authority geographic reference.'),
  ('Cebu Provincial Tourism Office', 'https://tourism.cebu.gov.ph/', 'tourism_directory', 'listings', 'official_reference', 'weekly', 'Official Cebu Provincial Government tourism directory.'),
  ('Cebu Provincial Tourism — Festivals', 'https://tourism.cebu.gov.ph/festivals/', 'events_and_festivals', 'events', 'official_feed', 'daily', 'Official Cebu provincial festival announcements.'),
  ('Sinulog Foundation Inc.', 'https://www.sinulogfoundationinc.com/', 'events_and_festivals', 'events', 'official_feed', 'daily', 'Official Sinulog schedule and announcements.'),
  ('LTFRB Region VII / Cebu City LPTRP', 'https://www.sunstar.com.ph/cebu/ltfrb-7-okays-cebu-city-route-plan', 'transportation', 'routes', 'official_reference', 'monthly', 'Approved Cebu City Local Public Transport Route Plan reference.');

CREATE TABLE IF NOT EXISTS discovery_job_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dataset_category TEXT NOT NULL,
  triggered_by TEXT NOT NULL DEFAULT 'admin',
  status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'skipped')),
  discovered_count INTEGER NOT NULL DEFAULT 0,
  duplicate_count INTEGER NOT NULL DEFAULT 0,
  rejected_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  executed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS discovered_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id INTEGER REFERENCES discovery_sources(id) ON DELETE SET NULL,
  dataset_category TEXT NOT NULL CHECK (dataset_category IN ('geographic', 'listings', 'events', 'routes')),
  title TEXT NOT NULL,
  lgu_slug TEXT,
  payload_json TEXT NOT NULL,
  source_url TEXT NOT NULL,
  missing_fields_json TEXT NOT NULL DEFAULT '[]',
  duplicate_warning TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected', 'skipped')),
  discovered_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_discovered_records_status
  ON discovered_records(dataset_category, review_status);
