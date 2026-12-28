# SulitSpot PH

**SulitSpot PH** is a practical discovery platform designed to help Filipino consumers find worthwhile places, activities, experiences, events, and transparent price comparisons — starting with all 53 Local Government Units (LGUs) of Cebu before expanding nationwide.

## Technology Stack

- **Frontend:** Next.js App Router (via `vinext`), React, TypeScript, Tailwind CSS
- **Hosting & Backend:** Cloudflare Workers (`@cloudflare/vite-plugin` + `cf` CLI)
- **Planned Infrastructure:** Cloudflare D1 (SQL database), Cloudflare R2 (images & files), Cloudflare KV (optional caching), Google Maps Platform, and OpenAI API (future AI assistant)

## Getting Started

### Prerequisites

- Node.js 20+ (tested on Node.js `v24.13.1`)
- npm 10+

### Installation

```bash
npm install
```

### Development Commands

```bash
# Start the local development server
npm run dev

# Run TypeScript type-checking
npx tsc --noEmit

# Build the production Cloudflare Workers bundle
npm run build

# Preview the built Worker locally
npm run start
```

## Deployment (GitHub → Cloudflare Workers)

SulitSpot PH uses a **GitHub → Cloudflare Workers** workflow:

1. Develop and verify changes locally (`npx tsc --noEmit` and `npm run build`).
2. Commit using conventional commit messages (e.g. `feat: ...`, `fix: ...`, `docs: ...`, `chore: ...`).
3. Push to the production branch (`main`) on GitHub (`https://github.com/Marnol20/SulitSpot-PH.git`).
4. Cloudflare Workers Builds automatically builds and deploys the updated Worker from `main`.

> Manual CLI deployment (`npm run deploy`) is also available once authenticated with Cloudflare, but production deployments should go through GitHub.

## Environment & Security

- Store local secrets in `.dev.vars` (ignored by Git).
- Store production secrets via Cloudflare Workers Secrets / Dashboard environment variables.
- Never commit `.env`, `.dev.vars`, API keys, or tokens.

## Project Documentation

- [AGENTS.md](./AGENTS.md) — Master project instructions, architecture, and development rules
- [CHANGELOG.md](./CHANGELOG.md) — Chronological log of project changes
