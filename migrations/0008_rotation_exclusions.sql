-- SulitSpot PH — Rotation Exclusions & Overlap Lock
-- Migration: 0008_rotation_exclusions.sql
-- Adds admin exclusion list and idempotent execution lock table to prevent
-- overlapping Cloudflare Cron Trigger runs.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rotation_exclusions (
  listing_id INTEGER PRIMARY KEY REFERENCES listings(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS rotation_locks (
  rotation_date TEXT PRIMARY KEY,
  locked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
