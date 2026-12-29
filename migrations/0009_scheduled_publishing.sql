-- SulitSpot PH — Scheduled Daily Publishing Queue
-- Migration: 0009_scheduled_publishing.sql
-- Adds optional publish_at (YYYY-MM-DD in Asia/Manila) to listings so the
-- 12:05 AM PHT Cloudflare Cron Trigger can automatically publish queued
-- verified Cebu listings every day.

ALTER TABLE listings ADD COLUMN publish_at TEXT;

CREATE INDEX IF NOT EXISTS idx_listings_publish_at
  ON listings(status, publish_at);
