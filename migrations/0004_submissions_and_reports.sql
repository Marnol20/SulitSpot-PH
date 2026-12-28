-- SulitSpot PH — Community Submissions & Incorrect Info Reports
-- Migration: 0004_submissions_and_reports.sql
-- Unverified submissions are always stored separately from published listings
-- and must be reviewed before publication.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  submission_type TEXT NOT NULL CHECK (
    submission_type IN ('new_place', 'report_issue')
  ),
  place_name TEXT NOT NULL,
  category_slug TEXT,
  lgu_slug TEXT,
  details TEXT NOT NULL,
  source_url TEXT,
  contact_email TEXT,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    review_status IN ('pending', 'approved', 'rejected')
  ),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_submissions_review_status
  ON submissions(review_status, created_at);
