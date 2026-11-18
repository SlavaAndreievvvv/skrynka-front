# Testing

- Runner: **`node --test`** (no test packages). `npm test` runs `src/**/*.test.ts` and `test/**/*.test.ts` (including the **architecture test**, which fails on any import that breaks the layer rules); `npm run test:integration` runs `test/**/*.integration.ts` (`test/integration/`) against a running backend and skips when it is unreachable.
- Tests sit next to the code. Test-only helpers live in `testing/` folders of their module; integration helpers live next to the integration test in `test/integration/`.
- Pure TS outside `core`/`i18n` is tested too: `app/routing/*.ts` (route guard decisions) and `features/*/utils/*.ts` — both are in `tsconfig.test.json`.
- **React components have no unit tests** (Node cannot run JSX without extra packages, and we add none). Keep components thin: every decision worth testing lives in `core/` or `i18n/` and is tested there; components are checked by `tsc`, lint and in the browser.
- **Fakes over mocks**: inject dependencies (`createApiClient({ fetch: fake.fetch })`, `createSession(fakeApi)`) instead of patching globals.
- Every `core/<module>/index.ts` has an `index.test.ts` that pins the public export list.
- **No hanging promises**: a controllable fake must settle *all* pending calls, so a broken invariant fails an assertion instead of freezing the run. Scripts set `--test-timeout`.
- For critical invariants (single-flight refresh, key derivation, isolation, no plaintext reaching the API, no secrets in logs) check that the test catches a deliberately broken implementation (mutation check) before trusting it.
- Crypto: the shared vector `core/crypto/testing/vectorV1.ts` must stay identical to `skrynka-back/test/fixtures/crypto-vector-v1.ts`.
- Slow work (600k PBKDF2) is derived once per file (`testing/vectorKeys.ts`), not per test.
- Test DSL helpers may be short nouns when they read like a sentence (`setup()`, `bearer(token)`); everything else follows `typescript.md` naming.
- **CI** (`.github/workflows/ci.yml`) runs every check above; the `integration` job starts the real skrynka-back and sets `SKRYNKA_REQUIRE_BACKEND=1`, so an unreachable backend fails the run instead of skipping it. Dependabot PRs skip that job (they cannot read `SKRYNKA_BACK_TOKEN`).
- Integration runs leave `it-…@example.test` users; clean up with
  `npm run db:psql -- -c "delete from users where email like 'it-%@example.test'"` (in skrynka-back).
