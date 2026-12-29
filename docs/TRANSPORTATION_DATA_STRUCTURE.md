# SulitSpot PH — Transportation Data Structure

## Database Table (`migrations/0012_transportation_routes.sql`)
`transportation_routes` is linked to `listings(id)` via `ON DELETE CASCADE`, allowing one listing to have multiple starting points and transportation modes without duplicating listing records.

Key columns:
- `starting_point`, `transportation_type`, `route_name`
- `boarding_location`, `drop_off_location`, `transfer_points_json`, `directions_json`
- `walking_distance_m`, `walking_duration_min`, `walking_directions_json`
- `estimated_min_travel_time`, `estimated_max_travel_time` (minutes)
- `estimated_min_fare_centavos`, `estimated_max_fare_centavos` (PHP centavos), `fare_basis`
- `google_maps_url`, `walking_maps_url`, `source_url`
- `verification_status`, `is_manually_verified`, `admin_notes`, `last_verified_at`
