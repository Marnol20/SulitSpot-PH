# Cloudflare Cron Trigger Setup Guide

This guide explains how Cloudflare Cron Triggers are configured, deployed, tested, and monitored for SulitSpot PH.

## 1. Cron Configuration (`cloudflare.config.ts`)

SulitSpot PH uses a custom Worker entrypoint (`worker/index.ts`) that delegates HTTP requests to `vinext/server/fetch-handler` and handles scheduled events via `scheduled(controller, env, ctx)`.

In `cloudflare.config.ts`:

```ts
import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "sulitspot-ph",
    entrypoint: "./worker/index.ts",
    triggers: [triggers.scheduled({ schedule: "5 16 * * *" })],
    ...
  }),
});
```

- **Cron Expression:** `5 16 * * *` (UTC)
- **Philippine Time:** `12:05 AM Asia/Manila` every day.

## 2. Applying D1 Migrations

Before deploying, ensure both rotation migrations are applied to your Cloudflare D1 database:

```powershell
npx cf d1 query d1bc32fb-66ae-43dd-9ec9-c811890c0c8f --sql "<SQL from migrations/0007_daily_rotation.sql>"
npx cf d1 query d1bc32fb-66ae-43dd-9ec9-c811890c0c8f --sql "<SQL from migrations/0008_rotation_exclusions.sql>"
```

## 3. Deploying & Verifying in Cloudflare Dashboard

1. Push your approved commit to GitHub (`git push origin main`).
2. Cloudflare Workers Builds will build and deploy `sulitspot-ph`.
3. Open **Cloudflare Dashboard → Workers & Pages → sulitspot-ph → Settings → Triggers → Cron Triggers**.
4. Confirm `5 16 * * *` is listed under **Cron Triggers**.
5. Open **Observability / Logs** (enabled in `cloudflare.config.ts`) to inspect `[SulitSpot Cron]` logs after each midnight run.

## 4. Troubleshooting

- **`D1 binding (DB) is not configured`:** Check `cloudflare.config.ts` and Cloudflare Dashboard → Worker Settings → Bindings to verify `DB` points to `sulitspot-ph-db`.
- **`Daily rotation disabled by admin`:** Re-enable rotation in `/admin` → **Daily Rotation**.
- **`No published listings available yet`:** Add and publish at least one verified Cebu listing in `/admin` → **Curated Listings**.
- **Failed execution:** Previous homepage selections remain intact; inspect `rotation_runs.error_message` in `/admin` or D1 Console.
