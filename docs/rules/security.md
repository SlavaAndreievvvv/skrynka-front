# Security invariants (zero-knowledge)

Never break these without an explicit request from the user. If a task seems to need it — stop and ask.

## Where secrets live

| Secret | Lives only in | Never |
|---|---|---|
| master password | the `unlock` / `register` call stack | sent to the server, stored, logged |
| `encKey` (non-extractable `CryptoKey`) | closure in `core/session` | returned, exported, put in React state |
| access token | closure in `core/api/services/tokenManager` | storage, React state, logs, URLs |
| refresh token | httpOnly cookie (browser-managed) | readable from JS |
| decrypted entries | memory (vault state) for rendering | storage, logs, analytics |

- `localStorage` may hold **only the last email** (`skrynka:last-email`) **and the chosen interface language** (`skrynka:locale`, validated on read). No `sessionStorage`, no IndexedDB for anything sensitive.
- Plaintext entry data goes to the server only via `session.encrypt(...)` → `{ iv, ciphertext }`.
- An entry's content is its list of fields, inside the encrypted entry. Every field value is a secret: hidden until revealed, never searchable (only field names are), copied only through the clearing clipboard, and never edited in a `type="password"` input — password inputs (`ui/PasswordField`) exist only in credential forms (`features/auth`, `features/backup`), enforced by `test/architecture/codeRules.ts` (a password manager would treat the entry dialog as a sign-in form: autofill the master password into it or "update" it with a CVV). A saved value shows dots in the form until revealed.
- Fields a newer app version wrote — top-level keys (`preservedFields`) and properties of a custom field (`extra`) — are re-encrypted untouched on edit and import, never shown.
- An entry's website becomes a link only through `buildEntryLink` (core/vault): `http(s)` only, no whitespace, no `user@host`, a plausible host; it opens with `target="_blank" rel="noopener noreferrer"`. Anything else is rendered as text — never put user text into `href` directly.
- Backup import: the file is untrusted (`parseBackup`, ≤ 25 MB; its KDF params go through `deriveKeys` bounds). A backup made with another password is opened with a key derived from that password inside the call; every entry is validated, duplicates and unreadable ones are skipped, the rest is re-encrypted with the current key **before** anything is sent (`ImportPlan` holds ciphertext only).
- Master-password change (`session.changeMasterPassword`): both passwords stay in that call; every entry is decrypted with the current key and re-encrypted with the new one inside `core/session` (unreadable ones travel unchanged); only authKeys, the new salt and ciphertext reach `/account/password`. The new key replaces the old one only after the server confirmed; a lock meanwhile wins.
- Errors carry no secrets: `ApiError` has status + path, `DecryptionError` has no details. Do not attach request bodies, keys or plaintext to errors or logs.

## Crypto

- Web Crypto API only. No crypto libraries.
- Randomness: `crypto.getRandomValues` (via `core/crypto`) — never `Math.random`.
- KDF params from `/auth/prelogin` are untrusted: `deriveKeys` enforces 100k–5M iterations and a 16-byte salt.
- Sensitive byte buffers are wiped after use with `withWiped`.
- Any change to key derivation must keep the shared test vector (`core/crypto/testing/vectorV1.ts`, identical in skrynka-back) passing.

## Dependencies & CSP

- Do not add npm packages without the user's approval (supply-chain / XSS risk). Approved runtime dependencies: `react`, `react-dom`, `clsx` (zero dependencies), `react-router` (+ `cookie-es`, `@remix-run/route-pattern`, both dependency-free). Check `dependencies` of anything new before proposing it.
- Production CSP allows `'self'` only: no inline `<script>`, no `style={...}`, no external fonts/CDNs, no `eval`, no `dangerouslySetInnerHTML`.
- The CSP lives in **two places that must stay identical**: the `<meta>` from `vite.config.ts` (build only) and the `Content-Security-Policy` header in `vercel.json`, which adds `frame-ancestors 'none'` (a `<meta>` cannot carry it). Change one → change the other. `vercel.json` also sends HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` and COOP.
- Hosting (Vercel): the SPA and `/api` share one origin — `vercel.json` rewrites `/api/*` to the backend project, everything else falls back to `index.html`. Keep it that way: the refresh cookie is `SameSite=Strict` and CSP `connect-src` is `'self'`.
- Requests use `credentials: 'same-origin'` and `cache: 'no-store'`.
