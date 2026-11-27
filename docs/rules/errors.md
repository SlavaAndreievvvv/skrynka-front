# Errors

## Hierarchy

| Layer | Error | When |
|---|---|---|
| transport (`core/api`) | `ApiError { status, path }` | non-2xx response |
| | `SessionExpiredError extends ApiError` | 401 that refresh could not recover; listeners already locked the vault |
| | `UnexpectedResponseError { path }` — **not** an ApiError | 2xx body breaks the contract (unreadable / wrong shape) |
| | `NetworkError { path, cause }` — **not** an ApiError | no response at all |
| | `AbortError` (DOMException) | passes through untouched — a cancel is not an error |
| crypto | `DecryptionError` | wrong key / tampering / malformed payload |
| domain `core/session` | `InvalidCredentialsError` (401), `AccountExistsError` (409), `TooManyAttemptsError` (429), `WeakMasterPasswordError`, `SessionLockedError` | sign-in / sign-up meaning |
| | `InvalidCurrentPasswordError` (403), `VaultChangedError` (409), `VaultTooLargeError` (413, or checked before sending) — via `mapPasswordChangeError` | master-password change; nothing changed |
| domain `core/vault` | `EntryNotFoundError` (404), `TooManyRequestsError` (429), `InvalidEntryError { field, problem }`, `EntryTooLargeError` | entry meaning; `UnreadableEntryError` stays internal (load counts it as `unreadableCount`) |
| | `InvalidBackupError { problem }`, `BackupPasswordError`, `StaleImportError` | backup import: bad file / wrong backup password / key changed after the check |

`i18n/formatters/errorMessages.ts` has one branch per class above (pinned by `errorMessages.test.ts`): a new error class needs a new message in **both** `uk/errors.ts` and `en/errors.ts` and a new test case.

## Rules

- **Statuses get meaning in exactly one place per domain**: `core/<domain>/errors/map<Domain>Error.ts`. It maps `ApiError` by `HTTP_STATUS` and keeps the original as `cause`; everything else passes through.
- **Features never branch on HTTP statuses** (`status === 401`, `hasStatus`) — they handle domain errors via `instanceof`, and turn any error into text with `getErrorMessage(error: unknown)` from `i18n`. Its last branch must accept anything (`unknown`, a string, `null`).
- `instanceof` checks go from the most specific class to the most general (a base class first would swallow subclasses).
- Every error class sets `this.name`. Chain causes with `{ cause }`, never by concatenating messages.
- Map by status (or a future backend error code), never by message text.

## Async style

- **No `void promise()`** (oxlint `no-void`). Every promise has a handler.
- Prefer `try/catch` over `.then(…, …)` / `.catch(…)` chains; one `try` may cover several `await`s. In tests use `assert.rejects(promise, validator)`.
- `.finally(...)` only to reset closure-local state (e.g. the in-flight refresh slot), never for UI state.
- Effects: inner `async` function with `try/catch`, then call it. Event handlers: `async` with `try/catch`.
- Never swallow silently. The only allowed swallow is a documented best-effort call (e.g. `logout`), with a comment saying why.
