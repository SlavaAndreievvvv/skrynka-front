# TypeScript & code style

oxlint enforces part of this (`npm run lint`): no `any`, `import type`, no `!`, `===`, no `else` after `return`, no nested ternaries, no `void`, `console` only `error`/`warn`, ≤ 3 parameters, imports first.

## Erasable syntax only (Node runs `.ts` directly in tests)

- Relative imports end in **`.ts` / `.tsx`**.
- No `enum`, `namespace`, parameter properties (`constructor(private x)`). Use `as const` objects + union types:
  ```ts
  export const HTTP_STATUS = { UNAUTHORIZED: 401, CONFLICT: 409 } as const
  export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  ```
- `import type` for type-only imports. `strict` is on. No `any`: take `unknown` and narrow with type guards — no `as unknown as` casts in production code.

## Explicit data handling

- **No non-null assertion `!`.** Narrow with a guard clause (e.g. `getRootElement()` throws if `#root` is missing).
- **`?.` only inside boundary helpers** that read untrusted input (JSON, cookies, headers, SDK objects) and return a narrowed value. Orchestration code works with values that were already narrowed. `??` is fine anywhere.

## Naming

- Functions: concrete verb + domain noun — `getEncKey`, `buildEntryPath`, `parseEntry`, `openSession`, `generateSalt`, `isMasterPasswordLongEnough`.
  Preferred verbs: `get/load/save/create/update/remove/generate/pick`, `build/format/parse/map…To…`, `open/close/show/hide/toggle`, `is/has/should/can`, handlers `on*` / `handle*`.
  Avoid abstract verbs (`process*`, `handleData*`, `perform*`, `execute*`, `manage*`, `compute*`). Exceptions: established crypto terms (`deriveKeys`, `encrypt`, `decrypt`) and `withX` higher-order helpers (`withWiped`).
- Variables, params, destructured fields: domain names. Not `data`, `result`, `value`, `item(s)`, `row(s)`, `list`, `obj`, `tmp` when a domain noun exists (`vaultEntries`, `entryRecord`, `shuffled`). Allowed: loop indices, `error` in `catch`, standard short forms (`id`, `url`, `req`, `res`).
- Booleans: `is/has/should/can…` (`isDeleted`, `hasCookie`).
- **Constants**: `UPPER_SNAKE_CASE` for module-level configuration values — primitives, regexes, frozen / `as const` objects and arrays (`IV_BYTES`, `AUTH_PATH`, `HTTP_STATUS`). Module-level functions and object instances are `camelCase` (`browserFetch`, `utf8Encoder`).
- **File names**: React components `PascalCase.tsx` in a folder of the same name (`Button/Button.tsx`); hooks `useCamelCase.ts` named exactly like the hook (`useAuthSubmit.ts`), next to the component when only it uses the hook; every other module — utils, types, services, constants, tests — `camelCase.ts` (`apiClient.ts`, `formFields.ts`, `authTypes.ts`, `apiClient.test.ts`); CSS `Component.module.css`, globals `reset.css` / `common.css`.

## Structure

- **One import block** at the top: packages → `#alias` imports (other units) → relative imports (same unit) → styles. No code between imports.
- Imports between units use **`#core/…`, `#features/…`, `#pages/…`, `#ui/…`, `#i18n/…`** and always target the unit's `index.ts`; relative paths only inside a unit (see architecture.md).
- **Early return** instead of `else` after a branch that exits; happy path last and unindented.
- Small functions that do one thing. More than 3 related parameters → one object parameter with a named type.
- Extract complex conditions into a named boolean or predicate. No nested ternaries.
- No conditional spreads inside object literals (`...(x ? { a: x } : {})`): build the fragment as a named `const` first.
- No magic numbers/strings: name them (`IV_BYTES`, `HTTP_STATUS.CONFLICT`, `AUTH_PATH.login`).
- Comments explain *why* (security reason, contract, race), not *what*. No commented-out code, no `TODO` without an owner.
- YAGNI: no abstraction without a real consumer; on the second duplicate extract, on the third refactor unconditionally.
- **Size limits** (oxlint): file ≤ 200 code lines, function ≤ 140, complexity ≤ 15 (`getErrorMessage`, a flat `instanceof` list, ≤ 25), nesting ≤ 3. Reaching one means split, not raise.
