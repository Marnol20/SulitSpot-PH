# Event Verification System

- **Event Statuses:** `upcoming`, `ongoing`, `completed`, `postponed`, `cancelled`.
- **Verification Statuses:** `verified`, `pending_review`, `unverified`, `outdated`.
- Only `verified` events with `upcoming` or `ongoing` status appear on `/events`.
- Duplicate and conflicting-date events are flagged via `detectDuplicateEvent()` in `lib/events-engine.ts` for administrator review.
