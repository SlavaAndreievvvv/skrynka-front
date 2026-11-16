# Testing

- Runner: **`node --test`** (no test packages). `npm test` runs `src/**/*.test.ts`; `npm run test:integration` runs `src/**/*.integration.ts` against a running backend (skipped when unreachable).
- Tests sit next to the code. Test-only helpers live in `testing/` folders.
- **Fakes over mocks**: inject dependencies (`createApiClient({ fetch: fake.fetch })`, `createSession(fakeApi)`) instead of patching globals.
- Every `core/<module>/index.ts` has an `index.test.ts` that pins the public export list.
- **No hanging promises**: a controllable fake must settle *all* pending calls, so a broken invariant fails an assertion instead of freezing the run. Scripts set `--test-timeout`.
- For critical invariants (single-flight refresh, key derivation, isolation) check that the test catches a deliberately broken implementation (mutation check) before trusting it.
- Crypto: the shared vector `core/crypto/testing/vector-v1.ts` must stay identical to `skrynka-back/test/fixtures/crypto-vector-v1.ts`.
- Slow work (600k PBKDF2) is derived once per file (`testing/vector-keys.ts`), not per test.
- Integration runs leave `it-…@example.test` users; clean up with
  `npm run db:psql -- -c "delete from users where email like 'it-%@example.test'"` (in skrynka-back).
