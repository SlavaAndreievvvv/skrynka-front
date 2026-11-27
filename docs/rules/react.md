# React (app/, pages/, features/, ui/)

## Files and folders

- **Every component has its own folder** named after it (`ui/`, `features/*/ui/`, `pages/`, `app/layouts/`, `app/router/`), with its stylesheet and an `index.ts`:
  ```
  ui/Button/
  ├─ Button.tsx
  ├─ Button.module.css
  └─ index.ts          export { Button } from './Button.tsx'
  ```
  Import a component through its folder index (`../../ui/Button/index.ts`), never the `.tsx` file of another folder.
- **Pages** (`pages/<Page>/`) render the content of one route: they receive dependencies as props from `app/router/router.tsx` and compose feature components. No frame (that is a layout route in `app/layouts/`), no routing, no business logic.
- **Layouts** (`app/layouts/<Layout>/`) are the frames of route groups (header, tabs, account bar) and render the page via `<Outlet/>`. Navigation (`NavLink`, route paths) lives only in `app/` — features know nothing about URLs.
- **Feature template** — the same folder names as `core` (like brainer's `core` / `funnels`):
  ```
  features/<name>/
  ├─ index.ts      public API: the building blocks pages use
  ├─ ui/           components, each in its own folder — with its own hook when the logic serves only it
  │                (ui/EntryForm/EntryForm.tsx + useEntryForm.ts)
  ├─ hooks/        hooks shared by several components of the feature (useVault.ts, useAuthSubmit.ts)
  ├─ entities/     the feature's types (authTypes.ts)
  └─ utils/        pure helpers without React (formFields.ts) + tests
  ```
  Inside a feature: `ui → hooks → utils, entities`. Domain logic does not live here — it goes to `core/`.
  - **Components are thin**: markup plus one call to their hook. State, handlers, effects and calls into core live in `use<Something>.ts` **in the component's folder** when only that component uses it; a hook used by several components goes to `hooks/`. Decisions worth a test still go to `utils/` (hooks have no unit tests).
  - **Components and hooks are arrow constants**, with arrow functions inside: `export const EntryForm = ({ entry, onDone }: EntryFormProps) => { … }`, `export const useEntryForm = (…) => { … }`; no `export default`. A hook returns one object; the component reads it as `form.handleSubmit`, `menu.isMenuOpen` (destructure a ref out of it: `const { menuContainerRef, ...menu } = useEntryMenu()`).
  - A React context object lives in `hooks/` next to the hook that reads it (`hooks/vaultContext.ts` + `hooks/useVault.ts`); the provider component is in `ui/`.
  - Browser-only helpers (they need `document`, e.g. `utils/downloadTextFile.ts`) may live in `utils/` without a unit test; their doc comment says so. Keep them tiny — every decision belongs in a tested pure function.
- **A stylesheet always lives next to its component.** There are no shared `styles/` folders in features: when two components need the same layout, extract a component (e.g. `AuthForm` — the form frame used by `LoginForm` and `RegisterForm`).
- Used by one feature → `features/<name>/ui/<Component>/`; used by several → `ui/<Component>/`.

## Components

- **Body order** inside a component / hook:
  1. values — hook calls first, all `useState` together as one block, then derived `const`s;
  2. functions — handlers (`useCallback` where it matters);
  3. effects — `useEffect` last;
  4. markup-only values (class names, formatted strings) right before `return`.
- **Dependencies come as props** from App (see `architecture.md`); props are typed as narrow slices of core services.
- **Session state** via `useSyncExternalStore(session.subscribe, session.getSnapshot)` (`useSessionSnapshot` from `features/account`, used by `app` and the account screens). Never copy secrets into React state.
- Global styles are only two files, imported once in `main.tsx`: `app/styles/reset.css` (browser reset, every selector in `:where()` = zero specificity) and `app/styles/common.css` (design tokens + base element styles). **Component modules never repeat the reset** (no `margin: 0`, `border: none` / `background: none` / `cursor: pointer` on buttons) and use tokens (`var(--space-4)`, `var(--font-size-small)`) instead of raw values.
- Styles: **CSS Modules** (`Component.module.css`). Combine class names with **`clsx`** — never with `[...].filter(Boolean).join(' ')` or template strings. State-dependent styling prefers ARIA attributes (`[aria-pressed='true']`, `[aria-invalid='true']`) over extra classes. No `style={...}` (CSP), no external fonts or CDNs.
- **Fluid by default.** Layouts adapt on their own: flex/grid with `flex-wrap`, intrinsic sizes and the "999 trick" (`flex: 999 1 <min>` on the text, `flex: 1 1 auto` on its buttons — the buttons stretch only after they wrap). Spacing and **all font sizes are fluid tokens** built with `clamp()` in `common.css` (`--font-size-*`, `--page-gutter`, `--layout-gap`, `--card-padding`); components never hard-code a font size. Media queries only for device capabilities (`prefers-color-scheme`, `pointer: coarse`), never for widths; when a component must change at a size, use a container query on its own box (`Dialog` and `Section` are `container-type: inline-size`). **Queries are nested inside the rule they change** (native CSS nesting, SCSS-style: `.actions > * { @container (max-width: 26rem) { … } }`, `:root { @media (pointer: coarse) { … } }`) — never a separate top-level block; a phone-width media query, if one is ever really needed, uses `@media (max-width: 40rem)` the same way. The build lowers nesting for older browsers.
- **Dialogs**: `Dialog` draws the title and ×; its content is `DialogBody` (the only part that scrolls, without a visible scrollbar) and `DialogFooter` (the actions; buttons share the width in a narrow dialog). A form inside a dialog wraps both (`<form>` as a flex column with `min-height: 0`), so its submit button sits in the footer. A dialog opened from a menu belongs to the component that owns the menu (the card), never to the menu itself — the menu closes, the dialog must stay.
- **Buttons never change width when their text changes**: a button that toggles its text passes the other one as `reservedLabel`; `busyLabel` is reserved automatically (every text sits in one grid cell, the hidden ones keep their space).
- **Menus ("⋯")**: an absolutely positioned list inside a `position: relative` wrapper next to its trigger (`aria-expanded`, `aria-controls`); Esc, a press outside or a choice closes it and returns focus to the trigger (`ui/EntryRow/useEntryMenu.ts`). A card with an open menu is lifted with `z-index` — cards with `container-type` are stacking contexts, so the next card would cover the menu. No native `popover` + CSS anchor positioning: it did not resolve in our browsers and fell back to the corner of the screen.
- Every visible string comes from `i18n` (`getMessages()` read during render, `getErrorMessage`, `getFormProblemMessage`; see i18n.md). Presentational `ui/` components take their texts as props.
- Async handlers and effects follow `errors.md` (try/catch, no `void`).

## Forms

- **Credential forms are uncontrolled**: values are read from `FormData` on submit, so master passwords never enter React state; secret inputs are emptied after a **failed** attempt (`clearSecretFields`); on success the form unmounts with the page — the password stays in the input until then so browser password managers can offer to save it. Only non-secret UI flags (busy, field problems, visibility toggle) are state.
- Validation decisions live in `core` (`validateLoginForm`, `validateRegistrationForm`, `findEntryProblems`); the form only shows the result next to each field.
- **When a field speaks up**: silent until it loses focus (a checkbox: until it is clicked), then re-checked on every keystroke — the error disappears as soon as the value is fixed, and a valid, filled-in field shows `isValid` (green frame). Submit marks every field as touched. Which field shows what is a pure, tested helper (`getFieldFeedback`, `getEntryFieldFeedback`); state holds only problems and the set of touched fields. Uncontrolled forms read `FormData` just for the check (`useFieldValidation`); after `clearSecretFields` the secret inputs become untouched again.
- Real `<label>`s, `noValidate` + our own messages, `type="button"` on non-submit buttons, `autoComplete` on credential fields (`username`, `current-password`, `new-password`).
- Secret values are hidden by default and never rendered into attributes (`title`, `data-*`, `aria-label`).
