# SulitSpot PH — Listing Data Requirements

## Required Fields
| Field | Validation Rule |
|---|---|
| **Name** | Official or recognized name (min 2 characters) |
| **Category** | One of the 11 SulitSpot PH parent categories |
| **City or Town** | Must match one of the 53 official Cebu LGUs (Cebu-only) |
| **Verified Description** | Factual, concise description (min 10 characters) |

## Optional Fields (Flagged for Review When Missing)
- **Minimum & Maximum Price (PHP):** Numerical values stored in centavos. Blank prices are never treated as free (`0`). If only one price is confirmed, it populates both min and max.
- **Price Basis:** `entrance_fee`, `starting_price`, `per_person`, `package_price`, or `estimated`.
- **Listing Photo & Image Source URL:** Valid `http://`, `https://`, or `/api/media/` URL. If missing or invalid, `image_status` is set to `needs_image`.
- **Source URL:** Official website, social page, or reliable directory link. Presence marks the listing `verified`; absence saves it as `unverified`.
- **Auto-Publish Date:** `YYYY-MM-DD` in `Asia/Manila` (PHT).
