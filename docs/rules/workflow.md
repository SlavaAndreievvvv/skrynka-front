# Workflow

Every change goes through the same pipeline (the `stage` skill in `.claude/skills/stage/` walks it step by step). The user approves the plan and merges the PR; everything in between is checked by machines and by the agent's own review.

## Stage pipeline

1. **Plan first, wait for the user's "ок".** Every plan for a non-trivial change starts with
   ```
   Relevant rules:
   - architecture.md — <how this change satisfies it>
   - errors.md — …
   ```
   Name each rule file that constrains the change and state the concrete consequence. Re-read them before writing code.
   Do not deviate from the security model or the API contract (root `../CLAUDE.md`) without approval. If you see a problem — say so first. No new packages without approval.
2. **Branch** `stage/<short-name>` from an up-to-date `main`. Never push to `main` directly: a push to `main` deploys to production (Vercel).
3. **Implement.** Every commit passes the pre-commit hook (`.githooks/pre-commit`: `tsc`, lint, unit + architecture tests; installed by `npm install`). Never `--no-verify` without the user's explicit consent.
4. **Check**: `npm run check` (types, lint, tests, build); `npm run test:integration` when `core/api` / `core/session` or the backend contract changed; look at UI changes in a browser when possible.
5. **Review**: run `/code-review high` on the stage diff (`main...HEAD`). Verify every finding against the code; fix the confirmed ones on the branch; list false positives with the reason.
6. **Rules**:
   - a review finding a machine could have caught → propose a new check (`test/architecture/codeRules.ts`, `.oxlintrc.json`);
   - a new pattern the rules do not cover, or a contradiction → ask the user whether to update the rules. Never update them silently.
7. **Docs**: update the rule files touched by the change and the **Статус** section of the root `../CLAUDE.md`.
8. **PR**: push the branch, `gh pr create` with the report below as the body, wait for CI (`gh pr checks --watch`). A red CI means the stage is not done.
9. **Report** to the user (Ukrainian) and wait: the user merges, the merge deploys.

## Report (PR body and the message to the user)

```
## Що змінилось          — user-visible behaviour, 3–6 lines
## Рев'ю                 — findings: fixed / not a bug (why) / left for later (why)
## Перевірки             — unit count, lint, types, build, integration, browser
## Що перевірити руками  — only what machines could not (phone layout, a real flow)
```

## Guardrails that run without anyone reading the code

| Where | What |
|---|---|
| `tsc` | types; a missing translation (i18n.md) |
| `.oxlintrc.json` | style rules (typescript.md) + size limits: file ≤ 200 code lines, function ≤ 140, complexity ≤ 15, nesting ≤ 3 |
| `test/architecture/dependencyRules.ts` | layer boundaries, `#aliases`, allowed packages |
| `test/architecture/codeRules.ts` | texts read during render, safe `href`, `noopener`, password inputs only in credential forms, storage in one place, no HTML injection / `eval` / inline styles / `Math.random` |
| unit tests | behaviour, security invariants (mutation-checked) |
| CI | all of the above + `npm audit`, build, integration against the real backend |

**Hitting a size limit means split** (a component → a subcomponent or its hook; a service → a helper); raising a limit needs the user's consent, like any rule change.

## Commits

English message with the `Co-Authored-By` trailer. Never commit `.env`.

Language: talk to the user in Ukrainian; code, identifiers and comments in English; UI text in Ukrainian and English (`i18n/uk/` + `i18n/en/`, see i18n.md).
