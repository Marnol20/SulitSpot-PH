-- SulitSpot PH — Listing Image URL Support
-- Migration: 0010_listing_image_url.sql
-- Stores either a Cloudflare R2 media URL (/api/media/...) or a verified
-- external image URL for each curated listing.

ALTER TABLE listings ADD COLUMN image_url TEXT;
