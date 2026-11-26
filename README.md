# skrynka-front

Web client of **Skrynka**, a zero-knowledge password manager: everything is encrypted in the browser (Web Crypto API); the server only ever sees ciphertext.

React 19 · TypeScript 7 · Vite 8 · Oxlint · `node --test`. Runtime dependencies: React, react-router, clsx — no crypto libraries.

```bash
npm install
npm run dev                 # http://localhost:5173, /api proxied to skrynka-back on :3000
npm test                    # unit tests
npm run test:integration    # full flow against a running skrynka-back
npm run build               # production build (adds the CSP)
```

CI (`.github/workflows/ci.yml`): `checks` (audit, lint, types, unit + architecture tests, build) and `integration` — checks out the private skrynka-back with the read-only secret `SKRYNKA_BACK_TOKEN`, starts it against PostgreSQL and runs `npm run test:integration` with `SKRYNKA_REQUIRE_BACKEND=1` (an unreachable backend fails instead of skipping). Dependabot updates npm packages and the SHA-pinned actions weekly.

## Production (Vercel)

A static Vite build on Vercel (preset **Vite**, no environment variables). `vercel.json`:

- rewrites `/api/*` to the skrynka-back project (`https://skrynka-back.vercel.app/api/*`), so the SPA and the API share one origin — the `SameSite=Strict` refresh cookie and CSP `connect-src 'self'` depend on it;
- falls back to `index.html` for every other path (react-router);
- sends the security headers: CSP (the same policy as the `<meta>` from `vite.config.ts`, plus `frame-ancestors 'none'` — keep both identical), HSTS, `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy`, COOP.

The backend URL is hard-coded in `vercel.json`; change it there if the API project moves. `SKRYNKA_API_URL=https://skrynka-front.vercel.app/api npm run test:integration` runs the full flow against production (see skrynka-back's README for cleaning up its test users).

Rules for contributors (and coding agents): [`CLAUDE.md`](CLAUDE.md) → `docs/rules/`.
