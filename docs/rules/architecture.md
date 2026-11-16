# Architecture

## Layers

```
src/
├─ core/       pure TypeScript, NO React — all security-relevant logic
├─ features/   screens and their hooks (auth, vault)
├─ ui/         shared presentational primitives (Button, Input, Modal…)
├─ i18n/       every UI string and every error message (uk.ts)
├─ services.ts composition root: the single api client + session
└─ main.tsx / App.tsx
```

- Dependencies point one way: `features → core, ui, i18n`. `core` never imports React, `features`, `ui` or `i18n`.
- Features get `api` / `session` from `src/services.ts`. They never call `createApiClient()` / `createSession()` themselves.

## Module shape (`core/<module>/`)

- **One `index.ts`** = the module's public API. Keep it narrow; `index.test.ts` pins the exact export list.
- Features import only from `core/<module>` (the index). Inside a module, files import each other directly.
- Tests sit next to the code (`*.test.ts`). Test-only helpers go to `testing/` (excluded from the app build).

**Infrastructure modules** (`crypto`, `api`) are split by responsibility: `crypto/{bytes,kdf,cipher,password}`, `api/{errors}` + `http`, `token-manager`, `api-client`, `contract`, `response-guards`.

**Domain modules** (`session`, `vault`) use the same sublayers — create a folder only once it has a file:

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

- `core/api` returns DTOs; domain services return entities. Features never see DTOs or `ApiError` statuses.
- `core/api/contract.ts` mirrors the backend contract by hand; `npm run test:integration` proves it against a running backend.

## Factories, not classes

- Services and stateful helpers are `createX(deps)` functions with closures. A closure keeps secrets (`encKey`, access token) truly private and makes fakes trivial.
- Dependencies are passed in (`createApiClient({ fetch })`, `createSession(api)`), never reached through globals — that is what makes `node --test` possible.
- Classes are used for errors only.
