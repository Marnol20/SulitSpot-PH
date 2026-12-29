# SulitSpot PH — Cloudflare Cron Schedules

Configured in `cloudflare.config.ts` and Cloudflare Dashboard → `sulitspot-ph` → Triggers → Cron Triggers:
- **Schedule:** `5 16 * * *` (UTC) = **12:05 AM Philippine Standard Time (`Asia/Manila`, UTC+8)** every day.
- **Jobs Executed:** Scheduled listing auto-publishing, daily featured rotation, and event lifecycle sync.
