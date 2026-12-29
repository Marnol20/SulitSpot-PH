# SulitSpot PH — Admin Security

- Every `/api/admin/*` route enforces `requireAdmin()` using Workers-native PBKDF2-SHA256 password hashing and HTTP-only session cookies (`lib/auth.ts`).
- No database credentials, R2 keys, or API keys are ever exposed to client components.
- Destructive actions (listing deletion) require explicit user confirmation, and `Archived` status is preferred for hiding real places safely.
