# Jetstream development instructions

- Keep changes small, readable and in the relevant domain. Start from README.md and the module table in docs/architecture.md; open only the necessary files. Search for symbols with grep/rg before retrieving snippets. Do not dump the entire source, browser tree, or minified Three.js.
- This is a static game. Preserve the existing script order and shared state contract; do not add frameworks, build steps, dependencies or an ES-module rewrite unless a concrete change requires them and the owner agrees.
- Preserve the local save schema, route indices and currency units. Do not reset or manipulate real player saves for testing. Use fixed-seed isolated tests. Separate a balance change from a refactor.
- For a bug, reproduce it, implement the smallest fix, and run the matching `node --test test/<domain>.test.cjs`. Before release run `npm run check` and `npm test`. Use `npm run test:balance` for simulation/balance changes. Record failing or skipped checks accurately.
- Browser QA is targeted: inspect one panel/control and use a narrow locator or screenshot rather than returning all rows. Use a disposable save for destructive test actions. Do not upload saves or credentials.
- Keep the private Site's hosting identity in its own repository; the public GitHub copy contains source, tests, docs and vendor license only. Do not publish .openai, credentials or runtime data to GitHub. Do not force-push or overwrite unrelated repository changes.
- Use concise release notes and report the tested outcome, any deliberate omissions and deployment status. Update the module map only when architecture changes.
