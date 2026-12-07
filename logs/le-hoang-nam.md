# AI Engineering Log – Le Hoang Nam (Team ByteCraft)

### Session 4 – Vitest, Supertest, Playwright & GitHub Actions CI
- **Goal:** Configure isolated test databases and write failing acceptance tests before US-03 implementation.
- **Key prompt(s):** `"Set up testing: server Vitest + Supertest with separate SQLite test DB, client Vitest + Testing Library + jsdom, root Playwright in /e2e."`
- **What the agent did:** Configured `vitest.config.ts`, `playwright.config.ts`, and `.github/workflows/ci.yml`.
- **What I checked:** Ran `npm test` and confirmed US-03 tests failed red first, then passed green after implementation.
- **What was wrong / what I changed:** Fixed `fileParallelism: false` in `server/vitest.config.ts` so parallel test files did not hit SQLite file locks.
- **What I learned:** Test database isolation is mandatory—never let automated tests touch `dev.db`.

## Final Reflection (Session 10)
1. **Workflow evolution:** Learned to treat tests as the specification rather than an afterthought generated after code is written.
2. **Time saved vs. lost:** Agent generated Supertest boilerplate in seconds; debugging SQLite concurrency took time until `fileParallelism: false` was set.
3. **Code ownership:** I own `server/tests/rsvps.test.ts`, `e2e/main-flow.spec.ts`, and `.github/workflows/ci.yml`.
4. **Personal rules:** (1) Write failing tests first; (2) Hunt for weak assertions; (3) Use role-based Playwright locators; (4) Keep CI required on `main`.
