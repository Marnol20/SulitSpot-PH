# Route Generation Architecture

1. **Corridor Resolution:** `resolveCebuCorridor(lguSlug)` determines the relevant Cebu hubs and transport types.
2. **Google Maps URL Generation:** `buildGoogleMapsUrls()` constructs desktop + mobile destination, transit, driving, and walking URLs from verified coordinates or destination + Cebu LGU.
3. **Manual Verification Protection:** `POST /api/admin/transportation` (`action: "auto_generate"`) never overwrites existing or manually verified (`is_manually_verified = 1`) routes.
4. **AI Explanation Layer:** `lib/ai-core.ts` explains real D1 `transportation_routes` and honestly states when routes are not yet verified.
