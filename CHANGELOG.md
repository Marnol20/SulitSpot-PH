# Changelog

All notable changes to **SulitSpot PH** are documented in this file.

## [0.3.0] - 2026-12-28

### Added
- **Typed Cloudflare D1 Data Layer (`lib/db.ts`):** Added parameterized SQL queries (`getListings`, `getListingBySlug`) with safe fallback to sample previews when D1 is not yet bound or migrated.
- **D1 Seed Migration:** Added `migrations/0002_seed_initial_data.sql` for the 6 core categories and base Region VII / Cebu geographic hierarchy.

### Changed
- Wired `/explore` and `/listings/[slug]` to load data through `lib/db.ts`.
- Documented the `DB` D1 binding in `cloudflare.config.ts` (commented until the remote D1 database is created so automatic deployments remain green).

## [0.2.0] - 2026-12-28

### Added
- **Normalized D1 Schema:** Created `migrations/0001_initial_schema.sql` with PSA PSGC `locations`, `categories`, `listings`, and `activity_packages` tables.
- **53 Cebu LGUs Dataset:** Added `lib/cebu-lgus.ts` covering all 3 Highly Urbanized Cities, 6 Component Cities, and 44 Municipalities.
- **Interactive Explore Page (`/explore`):** Added `app/explore/page.tsx` and `components/ExploreFilters.tsx` with keyword search, category filter, and grouped 53-LGU location filter.
- **Listing Detail Page (`/listings/[slug]`):** Added `app/listings/[slug]/page.tsx` with transparent metadata and sample package price comparison layout.

### Configured
- Enabled Cloudflare Workers Logs and Traces (`observability`) in `cloudflare.config.ts`.

## [0.1.0] - 2026-12-28

### Added
- **Milestone 1 Foundation:** Scaffolded Next.js App Router + TypeScript + Tailwind CSS project on Cloudflare Workers using `vinext` (`create-vinext-app`).
- **Design System & Layout:** Configured dark navy and warm orange theme in `app/globals.css`, plus accessible root layout (`app/layout.tsx`), responsive navigation bar (`components/Navbar.tsx`), and footer (`components/Footer.tsx`).
- **Homepage Structure:** Built `app/page.tsx` with discovery hero, search preview bar, 6 core category cards (`components/CategoryCard.tsx`), 53-LGU Cebu coverage breakdown, clearly labeled sample preview cards (`components/SampleListingCard.tsx`), and data trustworthiness pillars.
- **Documentation & Git Setup:** Added `README.md`, `CHANGELOG.md`, and hardened `.gitignore` to exclude `.env*`, `.dev.vars*`, `.cloudflare/`, `.vinext/`, and `.wrangler/`.

### Configured
- Added Cloudflare Workers configuration in `cloudflare.config.ts` (`sulitspot-ph`, compatibility date `2026-12-28`, static assets handling).
- Connected local Git repository to `https://github.com/Marnol20/SulitSpot-PH.git`.
