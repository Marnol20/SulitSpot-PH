# Automated Cebu Event Discovery

## Source Registry (`event_sources` in D1)
Seeded with official Cebu sources:
- Cebu Provincial Tourism Office — Festivals (`https://tourism.cebu.gov.ph/festivals/`)
- Cebu Provincial Government (`https://www.cebu.gov.ph/`)
- Sinulog Foundation Inc. (`https://www.sinulogfoundationinc.com/`)
- Waterfront Cebu Events & Entertainment (`https://www.waterfronthotels.com.ph/events_entertainment/`)

## Scheduled Lifecycle Automation
`worker/index.ts` invokes `syncEventLifecycle(env.DB, scheduledAt)` on the daily 12:05 AM PHT Cloudflare Cron Trigger to transition past events to `completed` and active events to `ongoing` while preserving manual `cancelled` / `postponed` overrides.
