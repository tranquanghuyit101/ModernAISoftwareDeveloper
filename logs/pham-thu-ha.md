# AI Engineering Log – Pham Thu Ha (Team ByteCraft)

### Session 7 – Security Hardening & CI Scanning
- **Goal:** Run `npm audit` and AI security review, remediate vulnerabilities at root cause, and enforce security rules in `CLAUDE.md`.
- **Key prompt(s):** `"Do a security review of this repository focusing on injection, broken access control, auth, XSS, secrets, and error leaks."`
- **What the agent did:** Identified `zod` CVE, missing security headers, unpinned JWT algorithm, and missing auth rate limiter; implemented fixes and tests.
- **What I checked:** Verified `npm test` (including `security.test.ts`), checked `git log` for leaked secrets (none), and confirmed `errorHandler` strips stack traces.
- **What was wrong / what I changed:** Rejected using `// nosemgrep` or ignoring `zod` high severity; upgraded `zod` to `^4.6.7` and added real middleware controls.
- **What I learned:** Never suppress a security finding without proving it is non-exploitable or fixing the root cause.

## Final Reflection (Session 10)
1. **Workflow evolution:** Shifted from assuming AI-generated Express code is secure to verifying ownership, headers, rate limits, and dependencies systematically.
2. **Time saved vs. lost:** Agent drafted `security.ts` middleware fast; verifying `npm audit` transitive trees required careful checking.
3. **Code ownership:** I own `server/src/middleware/security.ts`, `server/src/config/env.ts`, `render.yaml`, and `docs/security-report.md`.
4. **Personal rules:** (1) Enforce ownership on the server; (2) Pin JWT algorithms; (3) Never return stack traces; (4) Keep secrets out of git and prompts.
