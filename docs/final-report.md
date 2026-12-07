# Final Report – UniEvent (Team ByteCraft)

## 1. Problem & Users
University students and club organizers struggle with fragmented event announcements across Facebook groups, Zalo threads, and Google Forms. In informal interviews with 6 students and 2 club presidents, 5 out of 6 students missed at least one campus workshop due to scattered links, and organizers spent 30–45 minutes per event tracking RSVP capacities and checking weather manually. **UniEvent** targets undergraduate students and club organizers with one searchable event feed, real-time capacity-enforced RSVPs, and automated outdoor weather advisories.

## 2. Solution
Full specification: [docs/PRD.md](PRD.md).
Implemented all 5 Must user stories:
- **US-01 (Event CRUD):** Create, read, update, and delete campus events (`GET/POST/PUT/DELETE /api/events`).
- **US-02 (Auth & Ownership):** Email/password registration and login (`bcryptjs` + `HS256` JWT) with server-side `ownerId === req.user.id` enforcement (`403 Forbidden` on unauthorized edits/deletes).
- **US-03 (RSVP & Capacity):** Atomic `prisma.$transaction` RSVP upsert/cancel enforcing `goingCount < capacity` (`409 Conflict` when full).
- **US-04 (Search, Filter & Weather Advisory):** Case-insensitive keyword search (`title`, `location`, `description`, `city`), category filter, and `GET /api/events/:id/weather` wrapping Open-Meteo with a 4 s timeout and graceful fallback.
- **US-05 (Responsive & Accessible UI):** Mobile-first layout (`375 px`+), design tokens (`client/src/styles/tokens.css`), visible `<label>`s, `role="dialog"`, `role="alert"`, and `:focus-visible` outlines.

## 3. Architecture
```
Browser (React 19 + Vite + TypeScript, Vercel)
   │  HTTPS + Bearer JWT (VITE_API_URL)
   ▼
Express API (Node.js + TypeScript + Zod + Pino JSON logs, Render)
   ├──► Prisma ORM ──► SQLite (local/test) / PostgreSQL (Neon/Supabase prod)
   └──► Open-Meteo Geocoding & Forecast API (4 s timeout + fallback)
```
**Key decisions:**
- Separated `server/src/app.ts` (Express factory without `.listen()`) from `server/src/index.ts` (fail-fast `getEnvConfig(true)` + `.listen()`) so Supertest tests run against the real app in-process.
- Kept business logic in `server/src/services/` free of Express `req`/`res` objects for unit testability and clean separation of concerns.
- Used `tokens.css` CSS variables so generated UI components integrate cleanly without inline magic colours.

## 4. AI-Native Workflow
- **`CLAUDE.md`:** Maintained under 100 lines with exact commands, folder conventions, workflow rules (plan first, never edit tests to pass), and Session 7 security rules.
- **Plan Mode & Small Steps:** Features were planned before multi-file edits and verified with `npm test` + `git diff`.
- **Automations (`.claude/` & `.mcp.json`):**
  - `/test-and-fix` slash command: automates test-failure triage without modifying test files.
  - `/new-endpoint` slash command: scaffolds service + zod router + tests.
  - `code-reviewer` read-only subagent (`Read, Grep, Glob, Bash`): reviews diffs against `docs/PRD.md` and `CLAUDE.md`.
  - `.mcp.json`: connects Playwright MCP and our local Open-Meteo `mcp-weather` server.
- **What did not work / caught mistakes:** The agent initially returned `passwordHash` in `registerUser`, guessed `t.done == req.query.done` in Bug 3 of the bug hunt, and omitted a timeout on external `fetch()`. Human diff review and test-first TDD caught all three.

## 5. Quality (Testing, Security & Code Review)
- **Automated Tests:** 19 server API/unit tests (Auth, Events, RSVP capacity, Weather fallback, Security headers/JWT/rate-limit) + 3 React Testing Library component tests + 1 full Playwright E2E flow (`e2e/main-flow.spec.ts`), plus 8 regression tests in `Lab08_BugHunt`.
- **CI (`.github/workflows/ci.yml`):** Runs `npm run lint`, `npm run build`, `npm test`, `npm audit --audit-level=high`, Playwright E2E, and Semgrep SAST.
- **Security Fixes (Lab 07):** Upgraded `zod` (`3.24.2 -> ^4.6.7`), added defensive HTTP headers + disabled `X-Powered-By`, added sliding-window rate limiting on `/api/auth/*`, pinned `HS256` JWT verification, and verified server-only error stack traces.
- **Code Review Study (Lab 08):** Compared human vs. `code-reviewer` subagent review (5 human comments at 100% validity vs. 5 AI comments at 60% validity / 2 false positives), producing 4 empirical heuristics.

## 6. Deployment & Operations
- Configured `render.yaml`, `client/vercel.json`, PostgreSQL `schema.prisma`, `GET /health` DB probe, and Pino JSON logging with `requestId` and secret redaction.
- Documented operational procedures in [docs/runbook.md](runbook.md) and resolved a simulated `CORS_ORIGIN` trailing-slash SEV1 outage in [docs/postmortem-drill.md](postmortem-drill.md).

## 7. Team Contribution
| Member | S1–S5 Role | S6–S10 Role | Key Contributions |
|--------|------------|-------------|-------------------|
| Nguyen Minh Anh | Product/Spec owner | Reviewer | Problem statement, `docs/PRD.md`, `EventFiltersBar`, MVP feedback triage |
| Tran Quoc Huy | Tech lead | Security & DevOps lead | `CLAUDE.md`, Express/Prisma scaffold, US-02/US-04, `mcp-weather`, runbook |
| Le Hoang Nam | QA/Test lead | Product/Spec owner | Vitest/Supertest/Playwright setup, US-03 test-first suite, `.github/workflows/ci.yml` |
| Pham Thu Ha | Security & DevOps lead | Tech lead | `security.ts` (headers + rate limit), `zod` upgrade, `docs/security-report.md`, `render.yaml` |
| Vo Duc Thinh | Reviewer | QA/Test lead | `EventCard`, `tokens.css` a11y pass, `docs/review-comparison.md`, `docs/bug-hunt.md` |

## 8. Lessons Learned & Next Steps
- **Lessons:** Specs (`PRD.md`), context (`CLAUDE.md`), and failing tests first turn a coding agent from an unpredictable generator into a reliable engineering partner.
- **Next steps (EXE101):** Multi-club admin verification, `.ics` calendar export, and automated email/Telegram reminders 24 hours before `eventDate`.
