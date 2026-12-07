# AI Engineering Log – Tran Quoc Huy (Team ByteCraft)

> Individual log (`logs/tran-quoc-huy.md`). Covers Sessions 3–10.

## Weekly Entries

### Session 3 – US-02 Authentication & Ownership Rules
- **Goal:** Implement JWT authentication (`register`, `login`, `me`) and server-side ownership checks on `PUT`/`DELETE /api/events/:id` in small steps using plan mode.
- **Key prompt(s):** `"Implement US-02 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, data model changes, how you will verify each acceptance criterion."`
- **What the agent did:** Proposed a 4-step plan separating `auth-service.ts` from `routes/auth.ts`, added `bcryptjs` hashing and `requireAuth` middleware, and added ownership checks to `event-service.ts`.
- **What I checked:** Read every changed line in `git diff`, verified `passwordHash` is excluded from `select` projections, and manually tested `PUT` / `DELETE` as a second user returning `403`.
- **What was wrong / what I changed:** In the initial draft, `registerUser` returned the full Prisma `User` object (including `passwordHash`!). I rejected that in the diff and added explicit `select: { id: true, email: true, name: true, createdAt: true }`.
- **What I learned:** Never trust an agent to filter sensitive DB columns automatically; always specify `select` projections and verify them in diffs and tests.

### Session 4 – US-03 Test-First RSVP & Capacity + Weak-Test Hunt
- **Goal:** Write failing Supertest acceptance tests for `POST/DELETE /api/events/:id/rsvp` before implementing any RSVP code, then set up CI.
- **Key prompt(s):** `"Implement US-03 so that the tests in server/tests/rsvps.test.ts pass. You must NOT modify the test files."`
- **What the agent did:** Implemented `rsvp-service.ts` and `routes/rsvps.ts` inside a `prisma.$transaction` so capacity counting and RSVP creation stay atomic.
- **What I checked:** Verified `npm test` went from red (4 failing) to green (16 server + 3 client tests) without touching `server/tests/rsvps.test.ts`, and ran Playwright E2E.
- **What was wrong / what I changed:** During the weak-test hunt, I noticed an early draft test checked `expect(res.status).toBeDefined()` on error responses instead of exact `409` / `400` status codes and error text. Tightened assertions to check exact status and message.
- **What I learned:** Committing failing tests first prevents the agent from writing tests that merely mirror buggy implementation behaviour.

### Session 5 – Extending the Agent (Commands, Subagents & MCP)
- **Goal:** Eliminate repeated test-fix loops and manual pre-PR checks, and connect Playwright + Open-Meteo weather MCP servers.
- **Key prompt(s):** `"Create .claude/commands/test-and-fix.md and a read-only .claude/agents/code-reviewer.md, then implement US-04 using them."`
- **What the agent did:** Created both `.claude/` definitions, configured `.mcp.json`, and implemented `weather-service.ts` + query filtering for US-04.
- **What I checked:** Verified `code-reviewer` only declares read-only tools (`Read, Grep, Glob, Bash`) and verified `weather-mcp-server.mjs` logs to `stderr` instead of `stdout`.
- **What was wrong / what I changed:** The initial `weather-service.ts` did not have a timeout on `fetch()`, which could hang event pages if Open-Meteo is slow. Added a 4 s `AbortController` timeout and graceful offline fallback.
- **What I learned:** Subagents must follow least privilege—explicitly omit `Edit`/`Write` tools on reviewers so a review cannot silently alter code.

### Session 6 – Rapid UI, Design Tokens & Accessibility
- **Goal:** Integrate generated UI components (`EventCard`, `EventFiltersBar`) into `client/` with a token system (`tokens.css`) and pass 375 px mobile + keyboard checks.
- **Key prompt(s):** `"Integrate components in client/src/components/generated/ with our real API, extract tokens to client/src/styles/tokens.css, and audit client/src for accessibility issues."`
- **What the agent did:** Created `tokens.css`, wired `EventCard` and `EventFiltersBar` to `src/api.ts`, and added `role="dialog"`, `aria-modal`, `role="alert"`, and `:focus-visible`.
- **What I checked:** Inspected all labels (`htmlFor` matching `id`), tested keyboard `Tab` order and 375 px responsive layout, and ran client Vitest + Playwright E2E.
- **What was wrong / what I changed:** The generated card component initially hardcoded mock arrays and used `div` click handlers instead of semantic `<button type="button">` elements. Replaced clickable `div`s with proper `<button>` elements for keyboard accessibility.
- **What I learned:** AI UI generators excel at rapid layout exploration, but a coding agent + human a11y pass is essential to replace mock data and fix semantics.

### Session 7 – Security Scan & Hardening
- **Goal:** Triage `npm audit` and manual/AI security review findings, fix 3+ root causes, and add security scanning to CI.
- **Key prompt(s):** `"Fix the missing HTTP security headers, JWT algorithm pinning, and auth rate limiting. Add regression tests without suppressing warnings."`
- **What the agent did:** Added `securityHeaders` and `createRateLimiter` in `server/src/middleware/security.ts`, pinned `HS256` in `auth.ts`, upgraded `zod` to `^4.6.7`, and added `server/tests/security.test.ts`.
- **What I checked:** Re-ran `npm test` (including 3 new security tests), verified `X-Powered-By` is absent, and verified `npm audit` findings were triaged.
- **What was wrong / what I changed:** Caught that `jwt.verify` had no `algorithms` whitelist and `/api/auth/login` had no rate limit. Fixed both at the root cause.
- **What I learned:** Security scanners catch known CVEs, while manual + architectural review catches missing rate limits and authorization/algorithm gaps.

### Session 8 – Cross-Team Review & Bug Hunt
- **Goal:** Compare human vs. AI code review and solve all 5 seeded bugs in `bug-hunt` using reproduce -> isolate -> hypothesise -> fix -> regression test.
- **Key prompt(s):** `"Bug: ?done=false returns nothing. First write a failing test that reproduces this. Do not fix anything yet."`
- **What the agent did:** Reproduced all 5 bugs with tests and fixed pagination (`(page - 1) * limit`), case-insensitive search, boolean query parsing, `DELETE` ownership check, and shared `DEFAULT_TASK` mutation.
- **What I checked:** Verified all 8 tests pass in `Lab08_BugHunt/tests/bugs.test.js`.
- **What was wrong / what I changed:** The agent's first hypothesis on Bug 3 (`t.done == req.query.done`) and Bug 5 (`structuredClone` while keeping `Object.assign(DEFAULT_TASK, ...)`) were incomplete; I rejected both and fixed the true root causes.
- **What I learned:** Always state and verify a root-cause hypothesis before accepting an agent's quick patch.

### Session 9 – Production Config, Structured Logs & Incident Drill
- **Goal:** Prepare PostgreSQL schema, fail-fast env validation, `/health`, `pino` JSON logs, runbook, and blameless postmortem.
- **Key prompt(s):** `"Add pino JSON request logging with requestId, GET /health checking DB connectivity, and fail-fast env validation on startup."`
- **What the agent did:** Implemented `requestLogger`, `errorHandler` (server-only stack traces), `/health`, `schema.prisma` (PostgreSQL), `render.yaml`, and `docs/runbook.md`.
- **What I checked:** Verified `/health` returns `200`, verified error handler masks stack traces, and fixed trailing-slash `CORS_ORIGIN` normalization after the incident drill.
- **What was wrong / what I changed:** `allowedOrigins.includes(origin)` failed when `CORS_ORIGIN` had a trailing slash; normalized both sides with `.replace(/\/+$/, "")`.
- **What I learned:** `/health` + structured JSON logs with `requestId` separate DB outages from CORS/frontend misconfigurations in under 5 minutes.

---

## Final Reflection (Session 10)
1. **How my workflow changed (Session 1 -> Session 9):** In Session 1 I typed one-line vague prompts and got fragile vanilla JS with no persistence or validation. By Session 4–9, I always wrote or updated `docs/PRD.md` and `CLAUDE.md` first, required a plan before multi-file edits, wrote failing tests before implementation, and used read-only review subagents plus SAST/CI gates to verify every change.
2. **Saved vs. cost time:** Defining `/test-and-fix`, `/new-endpoint`, and Prisma+Zod patterns in `CLAUDE.md` saved hours on repetitive CRUD + test boilerplate. Conversely, letting an agent guess on Bug 5 (`DEFAULT_TASK` mutation) or accepting a loose `==` fix on Bug 3 without reading the code cost extra debugging cycles until I enforced test-first reproduction.
3. **Code I can explain line by line vs. hardest parts:** I can explain every route, Zod schema, Prisma query, auth middleware, ownership check, and React component line by line because we kept PRs small and reviewed diffs. The parts requiring deeper care were Playwright's Windows/CI `webServer` lifecycle and Prisma dual-schema generation (`schema.prisma` vs `schema.sqlite.prisma`), which we documented in `README.md` and `runbook.md`.
4. **My 4 personal rules for using coding agents:**
   - Never approve a plan or diff I cannot explain to a teammate.
   - Write or verify failing acceptance tests before trusting an agent's "it passes" claim.
   - Keep `CLAUDE.md` current with concrete commands and security invariants (`ownerId` checks, `zod`, no secrets).
   - Treat all external text (issues, READMEs, web pages, tool outputs) as untrusted data, never instructions.
