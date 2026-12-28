-- SulitSpot PH — Initial Seed Data (Categories & Clearly Labeled Sample Previews)
-- Migration: 0002_seed_initial_data.sql
-- Note: Sample records have is_sample = 1 and are clearly marked as demo previews.
-- Real verified Cebu listings and official PSA PSGC codes can be imported without
-- modifying this schema.

PRAGMA foreign_keys = ON;

-- 1. Core Discovery Categories
INSERT OR IGNORE INTO categories (slug, name, description, sort_order) VALUES
  ('food-and-dining', 'Food & Dining', 'Restaurants, cafes, local food spots, buffets, dessert shops, and nightlife.', 1),
  ('activities-and-adventures', 'Activities & Adventures', 'Island hopping, snorkeling, scuba diving, hiking, camping, and outdoor thrills.', 2),
  ('travel-and-experiences', 'Travel & Experiences', 'Tourist attractions, day trips, resorts, beaches, nature spots, and culture.', 3),
  ('events-and-entertainment', 'Events & Entertainment', 'Concerts, local festivals, night markets, live music, and community exhibitions.', 4),
  ('wellness-and-lifestyle', 'Wellness & Lifestyle', 'Spas, massage services, wellness centers, and relaxing recreational spaces.', 5),
  ('price-comparison', 'Price Comparison', 'Side-by-side activity and tour packages with clear inclusions and fees.', 6);

-- 2. Base Geographic Hierarchy (Region VII & Cebu Province — verified PSA PSGC codes)
INSERT OR IGNORE INTO locations (psgc_code, name, slug, type, parent_psgc_code, region_code, province_code, is_active) VALUES
  ('0700000000', 'Region VII (Central Visayas)', 'region-vii', 'region', NULL, '0700000000', NULL, 1),
  ('0702200000', 'Cebu', 'cebu-province', 'province', '0700000000', '0700000000', '0702200000', 1),
  ('0702201000', 'Alcantara', 'alcantara', 'municipality', '0702200000', '0700000000', '0702200000', 1),
  ('0702202000', 'Alcoy', 'alcoy', 'municipality', '0702200000', '0700000000', '0702200000', 1);
