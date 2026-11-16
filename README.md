# skrynka-front

Web client of **Skrynka**, a zero-knowledge password manager: everything is encrypted in the browser (Web Crypto API); the server only ever sees ciphertext.

React 19 · TypeScript 7 · Vite 8 · Oxlint · `node --test`. No runtime dependencies besides React.

```bash
npm install
npm run dev                 # http://localhost:5173, /api proxied to skrynka-back on :3000
npm test                    # unit tests
npm run test:integration    # full flow against a running skrynka-back
npm run build               # production build (adds the CSP)
```

Rules for contributors (and coding agents): [`CLAUDE.md`](CLAUDE.md) → `docs/rules/`.
