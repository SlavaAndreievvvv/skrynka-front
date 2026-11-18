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

Rules for contributors (and coding agents): [`CLAUDE.md`](CLAUDE.md) → `docs/rules/`.
