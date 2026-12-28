# Changelog

All notable changes to **SulitSpot PH** are documented in this file.

## [1.0.0] - 2026-12-29

### Added
- **Saved Spots & Favorites:** Added `components/FavoriteButton.tsx`, `app/saved/page.tsx`, and `migrations/0006_saved_items.sql`.
- **Grounded AI Cebu Discovery Assistant:** Added `app/assistant/page.tsx`, `components/AssistantChat.tsx`, and `app/api/assistant/route.ts` (strictly grounded in platform listings from `lib/db.ts`, supporting OpenAI when `OPENAI_API_KEY` is configured and zero-cost local matching otherwise).

### Changed
- Added `Saved` and `Ask AI` links to the main navigation bar and `Save Spot` bookmark button to listing detail pages.

## [0.8.0] - 2026-12-29

### Added
- **Admin Moderation & Curation APIs:** Added server-protected `/api/admin/submissions` (`GET`/`PATCH`) and `/api/admin/listings` (`GET`/`POST`/`PATCH`).
- **Interactive Admin Dashboard:** Built `components/AdminModerationPanel.tsx` and wired it into `/admin` for approving/rejecting community submissions, creating curated Cebu listings, and managing publication states (`draft`, `published`, `expired`, `archived`).

## [0.7.0] - 2026-12-29

### Added
- **Cloudflare R2 Media Storage Layer:** Added `lib/r2.ts`, admin-protected `POST /api/admin/upload` (JPEG/PNG/WebP, ≤ 5 MB), and public `GET /api/media/[...key]` with cache headers.
- **Environment Templates & Admin Bootstrap:** Added `.env.example`, `.dev.vars.example`, and `scripts/create-admin-hash.mjs` for generating PBKDF2-SHA256 admin SQL inserts locally.

### Changed
- Documented `MEDIA_BUCKET` R2 binding alongside `DB` D1 binding in `cloudflare.config.ts`.

## [0.6.0] - 2026-12-28

### Added
- **Workers-Native Auth & RBAC (`lib/auth.ts`):** Added Web Crypto PBKDF2-SHA256 password hashing, SHA-256 session tokens, HTTP-only cookies, `getCurrentUser()`, and `requireAdmin()`.
- **Auth Endpoints & UI:** Added `/api/auth/login`, `/api/auth/logout`, `/login`, and `migrations/0005_users_and_sessions.sql`.
- **Protected Admin Dashboard (`/admin`):** Added server-protected `app/admin/page.tsx` redirecting unauthenticated users to `/login`.

## [0.5.0] - 2026-12-28

### Added
- **Interactive Map Discovery (`/map`):** Added `app/map/page.tsx` and `components/CebuMapView.tsx` with Google Maps Platform integration (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`), synchronized listing cards, mobile Map/List toggle, and safe unconfigured fallback state.
- **Community Submissions & Reports (`/submit` & `/api/submissions`):** Added `app/submit/page.tsx`, `components/SubmissionForm.tsx`, `app/api/submissions/route.ts`, and `migrations/0004_submissions_and_reports.sql`.
- **Official PSA PSGC Importer:** Added `scripts/import-psgc-cebu.mjs` to convert official PSA PSGC CSV exports into D1 SQL seed migrations without inventing codes.

### Changed
- Wired `/map` and `/submit` into desktop and mobile navigation.

## [0.4.0] - 2026-12-28

### Added
- **Philippine Island Modern Brand Identity:** Centralized WCAG AA-calibrated Ocean Teal (`#123B3A`), Island Cream (`#F7F4EC`), Sunshine Gold (`#E9A84A`), Coral Sunset (`#E77C65`), Sea Glass (`#80B6A5`), and Deep Forest (`#293B3A`) design tokens in `app/globals.css`.
- **Custom Logo & Favicon:** Integrated `public/images/logo.png` and `public/favicon.png` across the navbar, footer, and page metadata.
- **Complete 11-Category Taxonomy & Time-Based Discovery:** Expanded `lib/categories.ts` to all 11 parent categories with subcategories, added `lib/time-discovery.ts` (5 Asia/Manila time periods with overnight schedule overlap logic + 7 budget tiers), and added `migrations/0003_taxonomy_and_schedules.sql`.
- **Android & iOS Mobile-First Experience:** Added 5-tab `components/MobileBottomNav.tsx` with `safe-area-inset-bottom`, swipeable horizontal carousels, compact mobile footer, and collapsible filter drawer on `/explore`.
- **2026 Motion & Interaction System:** Added CSS motion tokens (`prefers-reduced-motion` safe), `components/RevealOnScroll.tsx`, animated nav underlines, editorial hero image hover effects, and removable active filter pills.

### Changed
- Rewrote all visible headings, buttons, search placeholders, empty/loading states, and footer copy for everyday Filipino consumers with zero developer jargon.
- Upgraded Discover by Time, Sample Listing cards, Cebu Destinations bento, and How It Works sections with editorial photography and cohesive layouts.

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
