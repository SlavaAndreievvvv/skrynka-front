# Architecture

## Layers

```
src/
├─ main.tsx          Vite entry: revokes a leftover session, mounts <App/>
├─ app/              App.tsx (RouterProvider) · router.tsx (route table) · services.ts (composition root)
│                    · hooks/useSessionSnapshot.ts · routing/ (routeAccess + RouteGuard/, VaultRoute/) · styles/{reset,common}.css
├─ config/           routePaths.ts — constants every layer may read; imports nothing
├─ pages/<Page>/     route screens (LoginPage, RegisterPage, VaultPage): thin, compose features + ui
├─ core/             pure TypeScript, NO React — all security-relevant logic; every module uses the template below
│  ├─ common/        utils (json readers) — shared by ≥ 2 modules, depends on nothing
│  ├─ crypto/        entities · services · errors · utils · testing
│  ├─ api/           dto · entities · services · mappers · errors · testing
│  ├─ session/       entities · services · errors · testing
│  ├─ vault/         entities · services · mappers · errors · testing
│  └─ idle/          entities · services · testing
├─ features/<name>/  index.ts · ui/ · hooks/ · entities/ · utils/ — same folder names as core (see react.md)
├─ ui/<Component>/   shared presentational primitives — created together with their first consumer
└─ i18n/             index.ts · uk.ts (every UI string) · errorMessages.ts (getErrorMessage) · plural.ts
test/
└─ integration/      full flow against a running backend + its helpers (cookie jar, request probe)
```

- Dependencies point one way: `app → pages → features → ui, core, i18n, config`. `core` never imports React or any other layer; `ui` never imports `core`; features never import other features, `pages` or `app`; `config` imports nothing.
- **Only `app/` imports `app/services.ts`.** The route table (`app/router.tsx`) passes dependencies to pages as props (`<LoginPage session={session} lastEmailStore={…} />`), pages pass them on to feature components — the same rule as `core`, where dependencies are parameters. Props are typed as narrow slices (`Pick<Session, "unlock" | "register">`).
- **Routing** (react-router): every route is wrapped in `RouteGuard` with an access level; `getRedirectPath(access, sessionStatus)` (pure, tested) decides — a locked visitor only sees /login and /register, an unlocked user is sent from them to /vault, anything else goes to /vault. URLs never carry secrets, emails or search queries.
- A feature exposes its building blocks through `features/<name>/index.ts`; pages import only from there.

## Module template (`core/<module>/`) — the same for every module

```
core/<module>/
├─ index.ts · index.test.ts   the only public API; index.test.ts pins the export list
├─ entities/    types, constants and PURE domain logic (validation, bounds, builders). No I/O, no randomness
├─ services/    operations with I/O, state, randomness or Web Crypto (createX factories, deriveKeys, generateSalt…)
├─ mappers/     data conversions between shapes (unknown/DTO → DTO/entity)
├─ dto/         wire shapes of the backend contract (api only)
├─ errors/      error classes + map<Module>Error
├─ utils/       low-level helpers without domain meaning (base64, wipe, random)
└─ testing/     test-only helpers (excluded from the app build)
```

- **No other folder names in `core/<module>/`, and no files in the module root besides `index.ts` / `index.test.ts`.** Create a folder only once it has a file.
- One responsibility per file. Tests sit next to the code (`*.test.ts`) in the same folder.
- Features import only from `core/<module>` (the index). Inside a module, files import each other directly; across modules, only through the other module's `index.ts` (test helpers from `testing/` are the exception).
- Dependency direction inside a module: `services → entities, mappers, errors, utils`; `mappers → dto, entities, errors`; `entities → errors, utils` (validation throws domain errors; error classes are leaves). `entities` never import `services` or `mappers`.

## `core/common`

- Holds **domain-free** code used by **at least two** core modules (today: JSON readers for untrusted data). Code used by one module stays in that module (`crypto/utils/base64`, `idle/services/scheduler`).
- Depends on nothing else in `core`; every module may import it, only through `core/common/index.ts`.
- No error classes of its own: helpers take an `ErrorFactory` so each module throws its own domain error.
- Parse untrusted JSON with `readJsonObject` / `readRequiredString` / `readOptionalString` / `readRequiredNumber` — not with long `typeof … && 'x' in …` chains.

| Where does it go? | |
|---|---|
| a type, a constant, an `isValid…` / `assert…` / `build…` that only computes | `entities/` |
| touches the network, a clock, randomness, Web Crypto or keeps state | `services/` |
| turns one data shape into another (incl. untrusted JSON → DTO) | `mappers/` |
| a class that extends `Error`, or maps errors | `errors/` |
| generic byte/string helper with no domain words in it | `utils/` |

## Data flow

```
core/api/dto (wire) → core/api/mappers (parse) → core/<domain>/mappers → entity → features
```

- `core/api` returns DTOs; domain services return entities. Features never see DTOs or HTTP statuses.
- `dto/apiContract.ts` mirrors the backend contract by hand; `npm run test:integration` proves it against a running backend.

## Factories, not classes

- Services and stateful helpers are `createX(deps)` functions with closures: a closure keeps secrets (`encKey`, access token) truly private and makes fakes trivial.
- Dependencies are passed in (`createApiClient({ fetch })`, `createSession(api)`), never reached through globals — that is what makes `node --test` possible.
- Classes are used for errors only.

## New pattern? Ask about the rules

If a change introduces a folder, file kind or convention these rules do not cover — or contradicts one — ask the user whether to update the rules. Never change rules silently.
