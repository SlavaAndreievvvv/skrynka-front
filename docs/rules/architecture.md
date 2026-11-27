# Architecture

## Layers

```
src/
├─ main.tsx        mounts the app: imports only app/index.ts
├─ app/            composition: nothing imports app except main.tsx
│  ├─ index.ts · App.tsx · startApp.tsx (startup: revoke leftover session, render) · services.ts (composition root)
│  ├─ router/      router.tsx (route table) · routePaths.ts · routeAccess.ts (+test) · RouteGuard/
│  ├─ layouts/     AuthLayout/ · AuthTabs/ · VaultLayout/ — route frames rendering the page via <Outlet/>
│  └─ styles/      reset.css · common.css
├─ pages/<Page>/   content of one route (LoginPage, RegisterPage, VaultPage, ProfilePage) — no frame, no routing
├─ features/<name>/  scenarios: index.ts · ui/ · hooks/ · entities/ · utils/ (core's folder names; see react.md)
├─ ui/<Component>/ shared presentational components
├─ core/<module>/  pure TypeScript, NO React — all security-relevant logic (template below)
└─ i18n/           index.ts · uk/ + en/ (app, auth, vault, profile, errors, formProblems) · locale/ (language state, choice, getMessages) · formatters/ — see i18n.md
test/
├─ architecture/   dependency rules of src/, checked on every `npm test`
└─ integration/    full flow against a running backend + its helpers
```

| Layer | Role | May import |
|---|---|---|
| `app` | routing, layouts, composition root, startup, global styles | everything below |
| `pages` | what one route shows | `features`, `ui`, `core`, `i18n`, `react` |
| `features` | user scenarios (forms, hooks, their types/helpers) | `ui`, `core`, `i18n`, `react`, `clsx` — **not** other features, `react-router`, `pages`, `app` |
| `ui` | presentational components, texts via props | other `ui` components, `react`, `clsx` |
| `i18n` | texts, the current language and formatting | `core` |
| `core` | domain + security logic | other `core` modules; no packages at all |

- **Only `app/` knows about routing and services.** `app/router/router.tsx` passes dependencies to pages as props (`<LoginPage session={session} lastEmailStore={…} />`), pages pass them on to feature components — the same rule as `core`, where dependencies are parameters. Props are typed as narrow slices (`Pick<Session, "unlock" | "register">`).
- **Frames are layout routes**, not page imports: `AuthLayout` (header + `AuthTabs` + card) and `VaultLayout` (brand + tabs Сховище / Профіль + auto-logout; «Вийти» is on the profile page) wrap their child routes and render them via `<Outlet/>`. Pages render only their content.
- **Routing** (react-router): every layout route is wrapped in `RouteGuard`; `getRedirectPath(access, sessionStatus)` (pure, tested) decides — a locked visitor only sees /login and /register, an unlocked user is sent from them to /vault, anything else goes to /vault. URLs never carry secrets, emails or search queries.
- **Units**: `core/<module>`, `features/<name>`, `pages/<Page>`, `ui/<Component>`, `i18n`, `app`. Inside a unit imports are relative; **between units they go through the target's `index.ts` using an alias**: `#core/…`, `#features/…`, `#pages/…`, `#ui/…`, `#i18n/…` (`package.json` → `"imports"`, understood natively by Node, Vite and TypeScript). Test files may also import `testing/` helpers of other modules.
- **These rules are enforced** by `test/architecture/`: `findDependencyViolations` (imports between layers) and `findCodeViolations` (code rules from security.md, i18n.md, react.md). Both prove each rule catches its violation. A new layer, alias, package or code rule means updating that test together with the rule file.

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

- Holds **domain-free** code used by **at least two** core modules (today: JSON readers for untrusted data, the injectable `Scheduler` used by idle and clipboard, and `getBrowserStorage` used by the last-email and language stores). Code used by one module stays in that module (`crypto/utils/base64`).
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
