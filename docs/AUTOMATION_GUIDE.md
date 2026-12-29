# SulitSpot PH — Automation Guide

SulitSpot PH automates repetitive maintenance via Cloudflare Cron Triggers (`worker/index.ts`):
1. **Scheduled Publishing Queue:** Auto-publishes due `draft` listings (`publish_at <= today PHT`) at 12:05 AM PHT.
2. **Daily Featured Content Rotation:** Selects diverse, verified Cebu listings for the homepage while preserving pinned items and respecting exclusions.
3. **Event Lifecycle Sync:** Marks past events `completed` and active events `ongoing` while preserving manual `cancelled`/`postponed` overrides.
4. **Smart Task Center:** Continuously surfaces missing photos, missing prices, unverified listings, pending submissions, and failed runs in `/admin` → **Overview & Smart Tasks**.
