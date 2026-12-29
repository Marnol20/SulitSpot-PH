# SulitSpot PH — Auto-Publishing System

## How Scheduled Publishing Works
1. Admins assign an optional **Auto-Publish Date** (`publish_at`, `YYYY-MM-DD` in `Asia/Manila`) when creating, editing, or bulk-importing listings.
2. Every day at **12:05 AM Philippine Standard Time** (`5 16 * * *` UTC), Cloudflare Cron Triggers invoke `worker/index.ts → scheduled()`.
3. `runDailyRotation()` in `lib/daily-rotation-core.ts` automatically promotes due `draft` listings (`publish_at <= today` with valid title & description) to `published`, sets `published_at`, and includes them in today's featured rotation.

## Safety Guarantees
- Listings are never published before their scheduled date.
- Rejected or archived listings are never auto-published.
- Execution is idempotent and protected by `rotation_locks`.
