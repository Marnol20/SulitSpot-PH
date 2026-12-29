# SulitSpot PH — AI Recommendation Engine

`rankRecommendations()` in `lib/ai-core.ts` scores eligible listings by:
1. Verification status (+3 for verified listings)
2. Cebu LGU match (+4)
3. Category match (+4)
4. PHP budget fit (+3 when listed price is within user's stated budget)
5. Time-of-day suitability (+2)
6. Keyword relevance (+2 per matched keyword)
