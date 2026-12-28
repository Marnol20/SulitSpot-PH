# Changelog

All notable changes to **SulitSpot PH** are documented in this file.

## [0.1.0] - 2026-12-28

### Added
- **Milestone 1 Foundation:** Scaffolded Next.js App Router + TypeScript + Tailwind CSS project on Cloudflare Workers using `vinext` (`create-vinext-app`).
- **Design System & Layout:** Configured dark navy and warm orange theme in `app/globals.css`, plus accessible root layout (`app/layout.tsx`), responsive navigation bar (`components/Navbar.tsx`), and footer (`components/Footer.tsx`).
- **Homepage Structure:** Built `app/page.tsx` with discovery hero, search preview bar, 6 core category cards (`components/CategoryCard.tsx`), 53-LGU Cebu coverage breakdown, clearly labeled sample preview cards (`components/SampleListingCard.tsx`), and data trustworthiness pillars.
- **Documentation & Git Setup:** Added `README.md`, `CHANGELOG.md`, and hardened `.gitignore` to exclude `.env*`, `.dev.vars*`, `.cloudflare/`, `.vinext/`, and `.wrangler/`.

### Configured
- Added Cloudflare Workers configuration in `cloudflare.config.ts` (`sulitspot-ph`, compatibility date `2026-12-28`, static assets handling).
- Connected local Git repository to `https://github.com/Marnol20/SulitSpot-PH.git`.
