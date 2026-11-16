# React (features/, ui/)

- **One component per file** (`PascalCase.tsx`). Used by one feature → lives in that feature; used by several → `ui/`.
- **Body order** inside a component / hook:
  1. values — hook calls first, all `useState` together as one block, then derived `const`s;
  2. functions — handlers (`useCallback` where it matters);
  3. effects — `useEffect` last;
  4. markup-only values (class names, formatted strings) right before `return`.
- **Session state** via `useSyncExternalStore(session.subscribe, session.getSnapshot)`. Never copy secrets into React state.
- Styles: **CSS Modules** (`Component.module.css`). No `style={...}` (CSP), no external fonts or CDNs.
- Every visible string comes from `i18n/uk.ts`. Errors are shown via `getErrorMessage(error)`.
- Async handlers and effects follow `errors.md` (try/catch, no `void`).
- Forms: real `<label>`s, `type="button"` on non-submit buttons, `autoComplete` set on credential fields (`username`, `current-password`, `new-password`).
- Secret values are hidden by default and never rendered into attributes (`title`, `data-*`, `aria-label`).
