# SulitSpot PH — AI System Overview

SulitSpot AI (`components/FloatingAIAssistant.tsx` + `app/api/assistant/route.ts` + `lib/ai-core.ts`) is the central, context-aware discovery assistant for SulitSpot PH.

## Architecture Layers
1. **Core Instructions (`SULITSPOT_CORE_INSTRUCTIONS`)** — Stable brand voice ("Discover More. Spend Smarter.") and strict anti-fabrication rules.
2. **Website Knowledge (`SULITSPOT_WEBSITE_KNOWLEDGE`)** — Accurate map of implemented pages, 11 categories, 53 Cebu LGUs, and 5 `Asia/Manila` time periods.
3. **Live Database Grounding (`lib/db.ts`)** — Retrieves real listings and `transportation_routes` from Cloudflare D1 on demand.
4. **Conversation Memory** — Sends the last 6 conversation turns (`history`) so follow-ups like *"Which one is cheaper?"* or *"What about near IT Park?"* work naturally.
5. **Graceful Dual Mode** — Uses OpenAI `gpt-4o-mini` when `OPENAI_API_KEY` is configured as a Cloudflare Worker secret, and falls back seamlessly to the zero-cost grounded local engine (`buildGroundedReply`).
