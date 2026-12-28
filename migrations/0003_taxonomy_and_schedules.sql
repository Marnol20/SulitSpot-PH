-- SulitSpot PH — Discovery Taxonomy, Many-to-Many Categories & Operating Schedules
-- Migration: 0003_taxonomy_and_schedules.sql
-- Supports 11 parent categories, subcategories, overnight schedules (Asia/Manila),
-- happy-hour windows, and verified event dates without duplicating listings.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS subcategories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_subcategories_category
  ON subcategories(category_id);

-- Many-to-many junction table so one venue/experience can appear in multiple
-- relevant categories without duplicating the listing record.
CREATE TABLE IF NOT EXISTS listing_categories (
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  subcategory_id INTEGER REFERENCES subcategories(id) ON DELETE SET NULL,
  PRIMARY KEY (listing_id, category_id)
);

-- Structured operating & happy-hour schedules (supports overnight past-midnight hours)
CREATE TABLE IF NOT EXISTS listing_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listing_id INTEGER NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  schedule_type TEXT NOT NULL DEFAULT 'regular' CHECK (
    schedule_type IN ('regular', 'happy_hour', 'special', 'seasonal')
  ),
  day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TEXT NOT NULL,   -- HH:MM in Asia/Manila (e.g., '20:00')
  close_time TEXT NOT NULL,  -- HH:MM in Asia/Manila (e.g., '02:00' for overnight)
  crosses_midnight INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  is_verified INTEGER NOT NULL DEFAULT 0,
  last_verified_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_listing_schedules_listing
  ON listing_schedules(listing_id, schedule_type);
