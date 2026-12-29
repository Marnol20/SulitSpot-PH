# SulitSpot PH — AI Database Integration

- All AI recommendations come from `getListings()` and `getListingBySlug()` in `lib/db.ts` (backed by Cloudflare D1 `sulitspot-ph-db`).
- SulitSpot AI has **read-only** access to published listings and transportation routes — it never has access to `/api/admin/*` write operations.
- No database credentials or API keys are ever exposed to client components.
