# TypeScript & code style

## Erasable syntax only (Node runs `.ts` directly in tests)

- Relative imports end in **`.ts` / `.tsx`**.
- No `enum`, `namespace`, parameter properties (`constructor(private x)`) or other non-erasable syntax. Use `as const` objects + union types:
  ```ts
  export const HTTP_STATUS = { UNAUTHORIZED: 401, CONFLICT: 409 } as const
  export type HttpStatus = (typeof HTTP_STATUS)[keyof typeof HTTP_STATUS]
  ```
- `import type` for type-only imports (`verbatimModuleSyntax`).
- `strict` is on. No `any`: take `unknown` and narrow. No non-null `!` except on well-known DOM roots.

## Naming

- Functions: concrete verb + domain noun — `getEncKey`, `buildBackup`, `parseEntry`, `openSession`, `isMasterPasswordLongEnough`.
  Preferred verbs: `get/load/save/create/update/remove`, `build/format/parse/map…To…`, `open/close/show/hide/toggle`, `is/has/should/can`, handlers `on*` / `handle*`.
  Avoid abstract verbs (`process*`, `handleData*`, `perform*`, `execute*`, `manage*`, `compute*`). Exception: established crypto terms (`deriveKeys`, `encrypt`, `decrypt`).
- Variables: domain names, not container names (`vaultEntries`, not `data` / `items` / `list` / `result`).
- Module-level constants: `UPPER_SNAKE_CASE`; everything else `camelCase`. Types and React components: `PascalCase`.
- Files: `kebab-case.ts`; React component files: `PascalCase.tsx`; tests `*.test.ts`.

## Structure

- **One import block** at the top: external → internal → styles. No code between imports.
- **Early return** instead of `else` after a branch that exits.
- Small functions that do one thing; extract a named helper rather than nest.
- Comments explain *why* (security reason, contract, race), not *what*.
- No magic numbers/strings: name them (`IV_BYTES`, `HTTP_STATUS.CONFLICT`, `AUTH_PATH.login`).
