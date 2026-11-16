# Architecture

## Layers

```
src/
├─ main.tsx          Vite entry: revokes a leftover session, mounts <App/>
├─ app/              App.tsx (+ .module.css), services.ts (composition root), styles/global.css
├─ core/             pure TypeScript, NO React — all security-relevant logic
│  ├─ crypto/        infrastructure: bytes/ kdf/ cipher/ password/ testing/
│  ├─ api/           infrastructure: client/ http/ tokens/ errors/ testing/ + contract.ts
│  ├─ session/       domain: entities/ services/ errors/ testing/
│  └─ integration/   full-flow test against a running backend + its helpers (test-only)
├─ features/         screens and their hooks (auth, vault)
├─ ui/               shared presentational primitives (Button, Input, Modal…)
└─ i18n/             every UI string and every error message (uk.ts)
```

- Dependencies point one way: `app → features → core, ui, i18n`. `core` never imports React, `features`, `ui`, `i18n` or `app`.
- Features get `api` / `session` from `src/app/services.ts`; they never call `createApiClient()` / `createSession()` themselves.

## Folder rule

- **A module root holds only** `index.ts` (+ `index.test.ts`) and module-wide declarations (`contract.ts`, `algorithms.ts`, `*.constants.ts`). Everything else goes into a folder named after its responsibility.
- Create a folder only once it has a file. One responsibility per file (split `cookie-jar` and `request-probe`, do not bundle them).
- Tests sit next to the code (`*.test.ts`). Test-only helpers go to `testing/` (excluded from the app build).

## Module shape (`core/<module>/`)

- **One `index.ts`** = the module's public API. Keep it narrow; `index.test.ts` pins the exact export list.
- Features import only from `core/<module>` (the index). Inside a module, files import each other directly.

**Domain modules** (`session`, `vault`) use these sublayers:

| Folder | Holds |
|---|---|
| `entities/` | domain types + pure logic (validation, filters, builders). No I/O. |
| `services/` | `createX(deps)` factories that orchestrate I/O (api, crypto). No standalone domain helpers — those go to `entities/`. |
| `mappers/` | DTO → entity (e.g. encrypted `EntryRecord` → decrypted `VaultEntry`). |
| `errors/` | domain error classes + one `mapXError(error: unknown)` that gives HTTP statuses a domain meaning. |

## Data flow

```
core/api/contract.ts (DTO) → core/<domain>/mappers → entity → features
```

- `core/api` returns DTOs; domain services return entities. Features never see DTOs or HTTP statuses.
- `contract.ts` mirrors the backend contract by hand; `npm run test:integration` proves it against a running backend.

## Factories, not classes

- Services and stateful helpers are `createX(deps)` functions with closures: a closure keeps secrets (`encKey`, access token) truly private and makes fakes trivial.
- Dependencies are passed in (`createApiClient({ fetch })`, `createSession(api)`), never reached through globals — that is what makes `node --test` possible.
- Classes are used for errors only.

## New pattern? Ask about the rules

If a change introduces a folder, file kind or convention these rules do not cover — or contradicts one — ask the user whether to update the rules. Never change rules silently.
