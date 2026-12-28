/**
 * Local Admin Account SQL Generator (PBKDF2-SHA256)
 *
 * Usage:
 *   node scripts/create-admin-hash.mjs admin@sulitspot.ph "YourStrongPassword123!"
 *
 * Prints a ready-to-run D1 SQL INSERT statement using the exact same Web Crypto
 * PBKDF2-SHA256 format verified by lib/auth.ts. Never commit passwords to Git.
 */

const email = (process.argv[2] ?? "").trim().toLowerCase();
const password = process.argv[3] ?? "";

if (!email || password.length < 8) {
  console.error('Usage: node scripts/create-admin-hash.mjs <email> "<password (8+ chars)>"');
  process.exit(1);
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const iterations = 100_000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const key = await crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(password),
  "PBKDF2",
  false,
  ["deriveBits"]
);
const derived = await crypto.subtle.deriveBits(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations },
  key,
  256
);

const hash = `pbkdf2$${iterations}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(derived))}`;
const safeEmail = email.replace(/'/g, "''");

console.log(
  `INSERT INTO users (email, password_hash, role) VALUES ('${safeEmail}', '${hash}', 'admin');`
);
