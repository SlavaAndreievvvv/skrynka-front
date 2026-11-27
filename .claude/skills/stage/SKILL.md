---
name: stage
description: Run one Skrynka front-end stage end to end — plan with Relevant rules, branch, implement, checks, self code-review, docs, PR with CI, report. Use for every feature, fix or refactor in skrynka-front.
---

# Stage pipeline (skrynka-front)

Follow `docs/rules/workflow.md`. Short version with the exact commands:

1. **Plan** — read the rule files that apply; post the plan starting with `Relevant rules:`; stop until the user says «ок».
2. **Branch**
   ```bash
   git switch main && git pull --ff-only && git switch -c stage/<short-name>
   ```
3. **Implement** in small commits. The pre-commit hook runs `tsc`, lint and tests; if it fails, fix the code — never `--no-verify`.
4. **Check**
   ```bash
   npm run check                 # types, lint, unit + architecture tests, build
   npm run test:integration      # only if core/api, core/session or the API contract changed
   ```
   UI change → look at it in a browser (Vite on :5173; with no backend, a throwaway mock API in the scratchpad is fine).
5. **Review** — invoke the `code-review` skill with `high main...HEAD`. For every finding open the code and decide: real → fix on the branch (+ a test that fails without the fix); false → note why. If a machine check could have caught it, propose a rule in `test/architecture/codeRules.ts` or `.oxlintrc.json` (ask before adding).
6. **Docs** — update touched rule files and «Статус» in `../CLAUDE.md`.
7. **PR**
   ```bash
   git push -u origin HEAD
   gh pr create --base main --title "<what changed>" --body-file <report.md>
   gh pr checks --watch
   ```
   Red CI → fix and push again.
8. **Report** in Ukrainian using the template from workflow.md, with the PR link. Do not merge: the user merges, merging deploys to production.
