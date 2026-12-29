# SulitSpot PH — Automated Daily Content Rotation

This document explains how SulitSpot PH automatically refreshes featured homepage content every day at **12:05 AM Philippine Standard Time (`Asia/Manila`, UTC+8)** using **Cloudflare Cron Triggers** and **Cloudflare D1**.

## 1. Architecture Overview

```text
Cloudflare Cron Trigger (5 16 * * * UTC = 12:05 AM PHT)
        │
        ▼
worker/index.ts  ──►  scheduled(controller, env, ctx)
        │
        ▼
lib/daily-rotation.ts  ──►  runDailyRotation(env.DB, "cron")
        │
        ├─ Checks rotation_settings.is_enabled
        ├─ Acquires per-date lock in rotation_locks (prevents overlap)
        ├─ Loads published listings from D1 (never invents data)
        ├─ Preserves manually pinned items (is_pinned = 1)
        ├─ Skips admin-excluded listings (rotation_exclusions)
        ├─ Scores for verification, day theme, freshness, category & LGU diversity
        ├─ Idempotently updates today's daily_featured slots
        └─ Logs execution result in rotation_runs & releases lock
```

## 2. Philippine Timezone & Daily Themes

- All rotation dates use `Asia/Manila` (`YYYY-MM-DD`).
- Because the Philippines does not observe Daylight Saving Time, `Asia/Manila` is permanently `UTC+8`.
- `16:05 UTC` is always `00:05 PHT` (12:05 AM) of the next Philippine calendar day.
- Each day of the week (Monday–Sunday) has a curated discovery theme that boosts matching categories without excluding other verified Cebu listings.

## 3. Data Safety & Duplicate Prevention

1. **Original listings are never modified:** Rotation only writes references (`listing_id`) to `daily_featured`.
2. **Unique constraint:** `UNIQUE(rotation_date, section_key, listing_id)` prevents duplicate entries at the database level.
3. **Idempotent updates:** Re-running rotation on the same date replaces only non-pinned (`is_pinned = 0`) slots for that date.
4. **Overlap protection:** `rotation_locks` prevents concurrent cron executions for the same date (stale locks older than 10 minutes auto-expire).
5. **Failure preservation:** If an error occurs before selection completes, existing `daily_featured` rows are left untouched and the error is recorded in `rotation_runs`.

## 4. Database Tables & Migrations

- `migrations/0007_daily_rotation.sql`: `rotation_settings`, `daily_featured`, `rotation_runs`.
- `migrations/0008_rotation_exclusions.sql`: `rotation_exclusions`, `rotation_locks`.

## 5. Admin Controls (`/admin` → Daily Rotation)

Protected by SulitSpot PH's Workers-native admin session authentication (`requireAdmin()`):
- **Enable / Pause** automatic daily rotation (`action: "toggle"`).
- **Run Rotation Now** for immediate idempotent refresh.
- **Preview Next Rotation** without modifying D1 (`action: "preview"`).
- **Pin / Unpin** listings (`action: "pin"` / `"unpin"`).
- **Exclude / Re-include** listings (`action: "exclude"` / `"include"`).
- **Execution History** showing status, selected count, timestamp, and any error messages.

## 6. Running Tests Locally

```powershell
node --experimental-strip-types scripts/test-daily-rotation.ts
```
