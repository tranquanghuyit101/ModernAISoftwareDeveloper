# Exit Tickets Summary (Sessions 1–9)

## Session 1 – From Prompt to Running App
1. **Unrequested agent behaviour (vague prompt):** Chose plain vanilla HTML/JS with in-memory storage (lost on reload) and injected task titles via `innerHTML`.
2. **Most impactful prompt rule:** **Constraints** (specifying exact stack, fields, max 5 files, and length limits removed guesswork).

## Session 2 – Specs & Agent Context
- **Acceptance criterion owned (Tran Quoc Huy):** *"Given I am signed in as User B and send `PUT` or `DELETE` for an event owned by User A, when the request reaches the server, then the server returns `403` with `{ \"error\": \"Forbidden: you do not own this event\" }` and the DB record is unchanged."*

## Session 3 – Plan -> Build -> Verify
- **Diff line changed/rejected:** In the initial `auth-service.ts` draft, `prisma.user.create(...)` returned the full user model including `passwordHash`. Rejected that and added an explicit `select: { id: true, email: true, name: true, createdAt: true }` projection so password hashes never leave the service layer.

## Session 4 – Testing with AI
Quiz match (4 bugs -> test type that catches each first):
1. `calculateDiscount(-10)` returns a negative price -> **Unit test**
2. `POST /api/events` returns `500` instead of `400` when `title` is missing -> **API test (Supertest)**
3. Submit button is hidden off-screen on a `375 px` viewport or disabled state doesn't update after clicking RSVP -> **E2E test (Playwright)**
4. `DELETE /api/events/:id` allows User B to delete User A's event -> **API test (Supertest)**

## Session 5 – Extending Your Agent
- **Risk of giving an agent more tools:** Every added tool expands the blast radius if prompt injection or a misread instruction occurs (e.g., an external MCP tool reading private files or mutating production data).
- **How to limit it:** Apply least privilege—give read-only subagents like `code-reviewer` only `Read, Grep, Glob, Bash` (no `Edit`/`Write`), restrict MCP servers to official/audited packages in `.mcp.json`, and keep permission prompts enabled for destructive actions.

## Session 6 – Rapid UI & MVP Checkpoint
- **Better than coding agent:** Generated visual hierarchy, spacing, and card layout options in under a minute.
- **Worse than coding agent:** Invented mock arrays, dropped real API contracts, and used non-semantic clickable elements that failed keyboard accessibility until refactored.

## Session 7 – Secure AI Code
- **Most dangerous finding (1-minute pitch):** Missing rate limiting and unpinned JWT verification on `/api/auth/*`, combined with `zod@3.24.2` (`GHSA-mrhx-c7xc-m3w5` memory exhaustion DoS). An attacker could brute-force student passwords or send oversized payloads to exhaust server memory. Fixed by adding `createRateLimiter` on `/api/auth`, pinning `algorithms: ["HS256"]` in `jwt.verify`, adding defensive HTTP headers, and upgrading `zod` to `^4.6.7`.

## Session 8 – Code Review & Debugging with AI
- **Personal rule for trusting AI review:** Trust AI review to flag mechanical omissions (missing timeouts, duplicated helpers, missing `zod` checks), **never** trust it blindly on authorization or business-rule exceptions without verifying against `docs/PRD.md`.

## Session 9 – Deploy & Operate
- **Demo Day run-sheet:**
  - *Slides 1–2 (Problem & Solution, 1.5 min):* Nguyen Minh Anh
  - *Slide 3 (Live Demo on public URL, 2 min):* Tran Quoc Huy (driver) + Le Hoang Nam (narrator)
  - *Slides 4–6 (Architecture, Agent Workflow, Quality, 2.5 min):* Pham Thu Ha & Vo Duc Thinh
  - *Slides 7–8 (Team & Next Steps, 1 min):* Nguyen Minh Anh
  - *Backup plan:* Pre-recorded 2-minute MP4 of the full Register -> Create Event -> RSVP -> Weather flow if campus Wi-Fi fails.
