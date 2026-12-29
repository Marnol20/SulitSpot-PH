-- SulitSpot PH — "How to Get There" Transportation Routes
-- Migration: 0012_transportation_routes.sql
-- Stores structured public, local, and private Cebu transportation directions
-- linked to curated listings, with verification status and manual-edit protection.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS transportation_routes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  starting_point TEXT NOT NULL,
  transportation_type TEXT NOT NULL,
  route_name TEXT,
  boarding_location TEXT,
  drop_off_location TEXT,
  transfer_points_json TEXT,
  directions_json TEXT NOT NULL DEFAULT '[]',
  walking_distance_m INTEGER,
  walking_duration_min INTEGER,
  walking_directions_json TEXT,
  estimated_min_travel_time INTEGER,
  estimated_max_travel_time INTEGER,
  estimated_min_fare_centavos INTEGER,
  estimated_max_fare_centavos INTEGER,
  fare_basis TEXT,
  google_maps_url TEXT,
  walking_maps_url TEXT,
  source_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (verification_status IN ('verified', 'estimated', 'pending_verification', 'unavailable', 'outdated')),
  is_manually_verified INTEGER NOT NULL DEFAULT 0,
  admin_notes TEXT,
  last_verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_transportation_routes_listing
  ON transportation_routes(listing_id, starting_point);
