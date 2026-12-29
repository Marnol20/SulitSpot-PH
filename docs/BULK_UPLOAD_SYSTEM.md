# SulitSpot PH — Bulk Upload System

## Overview
The Bulk Upload Studio (`/admin` → **Bulk Upload**) lets administrators import verified Cebu listings from **CSV files** (including Excel spreadsheets exported as `.csv`) or **JSON arrays** with automatic column mapping, Cebu-only location validation, duplicate detection, and non-blocking missing-image tracking.

## Architecture
- **Parser & Validator:** `lib/bulk-import.ts` (RFC 4180 CSV parser, category/LGU normalizer, price validator, image URL validator, duplicate detector, rejected-row CSV exporter).
- **API Endpoint:** `POST /api/admin/listings/bulk`
  - `mode: "validate"` — dry-run preview against live D1 (`listings` & `locations`).
  - `mode: "import"` — imports selected valid rows with per-row duplicate resolution (`skip`, `update`, `create`).
- **Admin UI:** `components/BulkUploadStudio.tsx` integrated into `components/AdminModerationPanel.tsx`.

## Missing Image Policy
- Listings without a photo are **never blocked** from importing.
- They are saved with `image_status = 'needs_image'` and surfaced in `/admin` → **Curated Listings** under the **Needs Photo** filter so admins can upload photos to Cloudflare R2 later via **Edit**.

## Testing
```powershell
node --experimental-strip-types scripts/test-bulk-import.ts
```
