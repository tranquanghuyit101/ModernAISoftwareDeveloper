# Agent Automations Write-Up – UniEvent (Session 5)

## Summary of Repetitive Workflows Found (Part A)
During Weeks 2–4, our team repeated these tasks more than twice:
1. Running failing tests, reading stack traces, fixing source code (without touching test assertions), and re-running Vitest.
2. Reviewing `git diff main...HEAD` against `docs/PRD.md` and `CLAUDE.md` before opening PRs.
3. Manually testing UI flows (create event -> RSVP -> check list) in the browser after backend/frontend edits.
4. Scaffolding new Express routes with `zod` validation, service layer separation, and Supertest coverage.

We automated #1 and #4 as custom slash commands, #2 as a read-only subagent, and #3 + external weather lookup via MCP servers.

---

## Automation 1: `/test-and-fix` Slash Command (`.claude/commands/test-and-fix.md`)
1. **Goal:** Replaces the manual cycle of running `npm test`, parsing failures, editing source files, and verifying all tests pass without accidentally weakening test assertions.
2. **Design:** Custom slash command (`.claude/commands/test-and-fix.md`) taking `[optional test file or pattern]` via `$ARGUMENTS`. Outputs a summary table of failures and root-cause fixes.
3. **How to run it:**
   ```text
   /test-and-fix server/tests/rsvps.test.ts
   ```
4. **Before vs. after:**
   - *Before (manual):* ~12–15 minutes per multi-file failure loop; risk of agent modifying assertions if not reminded every prompt.
   - *After (automated):* ~3 minutes end-to-end with a structured failure/fix table and zero edited test files.
5. **Safety:** Explicitly instructs: *"Fix the SOURCE code under `server/src/` or `client/src/`. Do NOT edit files under `tests/`, `src/tests/`, or `e2e/`."* Also caps retries at 3 iterations to prevent runaway token loops.

---

## Automation 2: `code-reviewer` Subagent (`.claude/agents/code-reviewer.md`)
1. **Goal:** Replaces ad-hoc pre-PR diff checks and inconsistent review comments across team members.
2. **Design:** Project-scoped subagent with a dedicated system prompt and restricted tool list (`tools: Read, Grep, Glob, Bash`). Inspects `git diff main...HEAD` against `docs/PRD.md` and `CLAUDE.md`, outputs `[HIGH/MED/LOW] file:line - problem - suggested fix`, and concludes with `Ready for PR: yes/no`.
3. **How to run it:**
   ```text
   Use the code-reviewer subagent on my current branch.
   ```
4. **Before vs. after:**
   - *Before:* Reviewers often missed missing zod checks or leaked fields in large diffs (~20 minutes per review).
   - *After:* Consistent first-pass checklist in ~45 seconds, allowing human reviewers to focus on business logic and UX.
5. **Safety:** Enforced least-privilege via `tools: Read, Grep, Glob, Bash` (no `Edit` or `Write` tools granted), so the reviewer **cannot** silently modify code during a review.

---

## Automation 3 (Extra): `/new-endpoint` Slash Command (`.claude/commands/new-endpoint.md`)
1. **Goal:** Standardises creating a new API resource (service + zod-validated router + Supertest suite) for US-04 and future stories.
2. **Design:** Slash command taking `<resource-name>`. Enforces `CLAUDE.md` separation (`services/` has no Express `req`/`res`, `routes/` validates with `zod`).
3. **How to run it:** `/new-endpoint events`
4. **Safety:** Requires proposing a plan first and waiting for human approval before creating files.

---

## Automation 4: Playwright MCP & Stretch `weather` MCP Server (`.mcp.json`, `mcp-weather/`)
1. **Goal:** Gives the coding agent live browser verification (`@playwright/mcp@latest`) and live Open-Meteo weather lookup (`mcp-weather/weather-mcp-server.mjs`) during development of US-04.
2. **Design:** Project-scoped `.mcp.json` defining:
   - `playwright`: official `@playwright/mcp@latest` server for navigating `http://localhost:5173`, filling forms, and taking screenshots.
   - `weather`: local stdio MCP server (`mcp-weather/weather-mcp-server.mjs`) exposing `find_city` and `get_forecast` using Open-Meteo (no API key required) with an 8 s `AbortController` timeout.
3. **How to run it:**
   - Start Claude Code in the repo root (`.mcp.json` loads automatically; verify with `/mcp`).
   - Prompt: *"Start the dev server, use Playwright MCP to open http://localhost:5173, register/sign in, create an outdoor event, and verify the list and weather panel update."*
4. **Safety:**
   - Only uses the official `@playwright/mcp` package and our audited local `weather-mcp-server.mjs` (never untrusted third-party MCP servers).
   - `weather-mcp-server.mjs` validates all inputs with `zod` and logs errors to `stderr` so `stdout` carries only valid JSON-RPC frames.
