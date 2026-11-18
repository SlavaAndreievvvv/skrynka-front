# React (features/, ui/)

## Files and folders

- **Every component has its own folder** named after it, with its stylesheet and an `index.ts`:
  ```
  ui/Button/
  ├─ Button.tsx
  ├─ Button.module.css
  └─ index.ts          export { Button } from './Button.tsx'
  ```
  Import a component through its folder index (`../../../ui/Button/index.ts`), never the `.tsx` file of another folder.
- Used by one feature → `features/<name>/<Component>/`; used by several → `ui/<Component>/`.
- A feature folder holds only: `index.ts`, component folders, `hooks/` (`use-*.ts`), `utils/` (non-React helpers), `styles/` (stylesheets shared by several components of the feature), `<name>-types.ts`. Domain logic does not live here — it goes to `core/`.

## Components

- **Body order** inside a component / hook:
  1. values — hook calls first, all `useState` together as one block, then derived `const`s;
  2. functions — handlers (`useCallback` where it matters);
  3. effects — `useEffect` last;
  4. markup-only values (class names, formatted strings) right before `return`.
- **Dependencies come as props** from App (see `architecture.md`); props are typed as narrow slices of core services.
- **Session state** via `useSyncExternalStore(session.subscribe, session.getSnapshot)` (`app/use-session-snapshot.ts`). Never copy secrets into React state.
- Global styles are only two files, imported once in `main.tsx`: `app/styles/reset.css` (browser reset, every selector in `:where()` = zero specificity) and `app/styles/common.css` (design tokens + base element styles). **Component modules never repeat the reset** (no `margin: 0`, `border: none` / `background: none` / `cursor: pointer` on buttons) and use tokens (`var(--space-4)`, `var(--font-size-small)`) instead of raw values.
- Styles: **CSS Modules** (`Component.module.css`). Combine class names with **`clsx`** — never with `[...].filter(Boolean).join(' ')` or template strings. State-dependent styling prefers ARIA attributes (`[aria-pressed='true']`, `[aria-invalid='true']`) over extra classes. No `style={...}` (CSP), no external fonts or CDNs.
- Every visible string comes from `i18n` (`uk`, `getErrorMessage`, `getFormProblemMessage`). Presentational `ui/` components take their texts as props.
- Async handlers and effects follow `errors.md` (try/catch, no `void`).

## Forms

- **Credential forms are uncontrolled**: values are read from `FormData` on submit, so master passwords never enter React state; secret inputs are emptied right after a submit attempt (`clearSecretFields`). Only non-secret UI flags (busy, field problems, visibility toggle) are state.
- Validation decisions live in `core` (`validateLoginForm`, `validateRegistrationForm`); the form only shows the result next to each field.
- Real `<label>`s, `noValidate` + our own messages, `type="button"` on non-submit buttons, `autoComplete` on credential fields (`username`, `current-password`, `new-password`).
- Secret values are hidden by default and never rendered into attributes (`title`, `data-*`, `aria-label`).
