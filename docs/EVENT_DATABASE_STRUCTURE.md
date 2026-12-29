# Event Database Structure

Defined in `migrations/0013_events_and_sources.sql` (applied to live D1 `sulitspot-ph-db`):
- `event_sources` — Official Cebu event source registry (`name`, `source_url`, `source_type`, `is_trusted`, `is_active`, `last_checked_at`).
- `events` — Normalized Cebu event records linked to `locations(psgc_code)` with `start_date`, `end_date`, `start_time`, `end_time`, `image_url`, `image_status`, `source_url`, `ticket_url`, `price_min_centavos`, `price_max_centavos`, `is_free`, `event_status`, `verification_status`, and `last_verified_at`.
