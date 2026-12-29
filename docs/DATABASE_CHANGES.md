# SulitSpot PH — Database Changes Summary

All migrations live in `migrations/` and have been applied to live Cloudflare D1 (`sulitspot-ph-db`):
- `0007_daily_rotation.sql` — `rotation_settings`, `daily_featured`, `rotation_runs`
- `0008_rotation_exclusions.sql` — `rotation_exclusions`, `rotation_locks`
- `0009_scheduled_publishing.sql` — `listings.publish_at`
- `0010_listing_image_url.sql` — `listings.image_url`
- `0011_bulk_upload_fields.sql` — `price_basis`, `image_source_url`, `image_status`, `published_at`
- `0012_transportation_routes.sql` — `transportation_routes`
- `0013_events_and_sources.sql` — `event_sources`, `events`
- `0014_admin_center.sql` — `audit_logs`
