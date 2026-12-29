-- SulitSpot PH — Automated Daily Content Rotation & Execution History
-- Migration: 0007_daily_rotation.sql
-- Supports Asia/Manila daily featured selections, rotation history, duplicate
-- prevention, and admin automation controls.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rotation_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  is_enabled INTEGER NOT NULL DEFAULT 1,
  rotation_hour_pht INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

INSERT OR IGNORE INTO rotation_settings (id, is_enabled, rotation_hour_pht)
VALUES (1, 1, 0);

CREATE TABLE IF NOT EXISTS daily_featured (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rotation_date TEXT NOT NULL, -- YYYY-MM-DD in Asia/Manila
  section_key TEXT NOT NULL DEFAULT 'todays_featured',
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  UNIQUE(rotation_date, section_key, listing_id)
);

CREATE INDEX IF NOT EXISTS idx_daily_featured_date_section
  ON daily_featured(rotation_date, section_key, position);

CREATE TABLE IF NOT EXISTS rotation_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rotation_date TEXT NOT NULL,
  triggered_by TEXT NOT NULL CHECK (triggered_by IN ('cron', 'admin')),
  status TEXT NOT NULL CHECK (status IN ('success', 'failed', 'skipped')),
  selected_count INTEGER NOT NULL DEFAULT 0,
  error_message TEXT,
  executed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_rotation_runs_executed
  ON rotation_runs(executed_at DESC);
