-- SulitSpot PH — Bulk Upload & Data Quality Tracking Fields
-- Migration: 0011_bulk_upload_fields.sql
-- Adds pricing basis, image source attribution, image availability status,
-- and published_at timestamp to support automated bulk import and review.

ALTER TABLE listings ADD COLUMN price_basis TEXT;
ALTER TABLE listings ADD COLUMN image_source_url TEXT;
ALTER TABLE listings ADD COLUMN image_status TEXT NOT NULL DEFAULT 'needs_image';
ALTER TABLE listings ADD COLUMN published_at TEXT;

UPDATE listings
SET image_status = 'available'
WHERE image_url IS NOT NULL AND trim(image_url) != '';

CREATE INDEX IF NOT EXISTS idx_listings_image_status
  ON listings(image_status);
