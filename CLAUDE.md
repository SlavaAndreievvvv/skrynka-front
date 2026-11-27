# skrynka-front — rules for writing code

Product spec, security model and API contract: `../CLAUDE.md` (outside this repo).
These rules are versioned with the code; follow them for every change and list the relevant ones in each plan.

@docs/rules/workflow.md
@docs/rules/architecture.md
@docs/rules/security.md
@docs/rules/errors.md
@docs/rules/i18n.md
@docs/rules/typescript.md
@docs/rules/react.md
@docs/rules/testing.md

## Commands

| | |
|---|---|
| `npm run dev` | Vite on http://localhost:5173 (`/api` proxied to :3000) |
| `npm test` | unit tests (`node --test`) |
| `npm run test:integration` | full flow against a running skrynka-back |
| `npm run check` | everything a commit/PR needs: types, lint, unit + architecture tests, build |
| `npx tsc -b` · `npm run lint` · `npm run build` | types · oxlint (incl. size limits) · production build (adds CSP) |

Every change follows the stage pipeline in `docs/rules/workflow.md` (`stage` skill): branch → checks → self-review → PR → the user merges.
