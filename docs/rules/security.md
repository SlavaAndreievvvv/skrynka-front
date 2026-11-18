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

- `localStorage` may hold **only the last email**. No `sessionStorage`, no IndexedDB for anything sensitive.
- Plaintext entry data goes to the server only via `session.encrypt(...)` → `{ iv, ciphertext }`.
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
- Requests use `credentials: 'same-origin'` and `cache: 'no-store'`.
