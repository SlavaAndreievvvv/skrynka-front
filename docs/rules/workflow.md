# Workflow

1. **Plan first, wait for the user's "ок".** Every plan for a non-trivial change starts with
   ```
   Relevant rules:
   - architecture.md — <how this change satisfies it>
   - errors.md — …
   ```
   Name each rule file that constrains the change and state the concrete consequence. Re-read them before writing code.
2. Do not deviate from the security model or the API contract (root `../CLAUDE.md`) without approval. If you see a problem — say so first.
3. Do not add packages without approval.
4. Before reporting a stage as done: `npm test`, `npx tsc -b`, `npm run lint`, `npm run build` (and `npm run test:integration` when api/session changed). CI runs the same on every push/PR to `main`; a red CI means the stage is not done.
5. **Rule consistency**: if the change introduced a pattern the rules do not cover, or contradicts a rule, ask the user whether to update the rules. Never update them silently.
6. Update the **Статус** section of the root `../CLAUDE.md`.
7. Commit **and push** after every finished stage (English message, `Co-Authored-By` trailer). Never commit `.env`.

Language: talk to the user in Ukrainian; code, identifiers and comments in English; UI text in Ukrainian and English (`i18n/uk/` + `i18n/en/`, see i18n.md).
