# SulitSpot PH — Transportation Verification Policy

## Verification Statuses
- `verified` — Confirmed by an administrator from a reliable source.
- `estimated` — Approximate fare or duration, clearly labeled as an estimate.
- `pending_verification` — Starter route scaffold awaiting administrator review.
- `unavailable` — Route not currently operating.
- `outdated` — Flagged for re-verification.

## Accuracy Rules
1. Never fabricate jeepney route numbers, fares, or travel durations.
2. When fare or travel time is unavailable, display *"Fare information not yet verified."* / *"Travel time not yet verified."*
3. Manually verified routes (`is_manually_verified = 1`) are protected from being overwritten by automated hub-route generation.
