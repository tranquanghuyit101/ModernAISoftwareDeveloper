# Security Report – Team ByteCraft (Session 7)

## 1. Scans Run
| Tool | Command | Date | Findings |
|------|---------|------|----------|
| npm audit (initial) | `npm audit` (root workspace) | 2026-12-07 | 8 total (1 moderate, 5 high, 2 critical) |
| npm audit (after `zod` upgrade) | `npm audit` | 2026-12-07 | 7 total (0 runtime production-route app-code CVEs; remaining 7 are dev/build CLI chains: `vitest`/`tinypool` and `prisma` CLI `@prisma/config`) |
| Manual / AI security review | Custom security checklist against `server/src/` and `client/src/` | 2026-12-07 | 3 real code-level hardening gaps fixed + 5 mandatory checks verified |
| Semgrep CI | Configured in `.github/workflows/ci.yml` (`semgrep/semgrep` container) | Configured | Runs `semgrep scan --config auto --error` on PRs/pushes in GitHub Actions (not installed locally on Windows host) |

## 2. Findings Overview & Triage
| Source | Finding | File / Package | Real issue? | Severity | Decision & Reason |
|--------|---------|----------------|-------------|----------|-------------------|
| `npm audit` | `zod <4.6.6` memory exhaustion on oversized constrained collections (`GHSA-mrhx-c7xc-m3w5`) | `server/package.json` (`zod`) | Yes | High | **Fixed now:** upgraded `zod` to `^4.6.7`. |
| AI / Manual review | Missing defensive HTTP headers & `X-Powered-By` header exposed | `server/src/app.ts` | Yes | Medium | **Fixed now:** added `securityHeaders` middleware and `app.disable("x-powered-by")`. |
| AI / Manual review | No brute-force rate limiting on `/api/auth/login` and `/api/auth/register` | `server/src/app.ts`, `routes/auth.ts` | Yes | High | **Fixed now:** added `createRateLimiter` on `/api/auth`. |
| AI / Manual review | `jwt.verify` lacked explicit `algorithms: ["HS256"]` pinning | `server/src/middleware/auth.ts` | Yes | Medium | **Fixed now:** pinned `algorithms: ["HS256"]` on sign and verify. |
| `npm audit` | `tinypool <=2.1.1` / `@vitest/mocker` / `vitest` (`GHSA-5gmw-xhrv-c9v3`) | `devDependencies` (`vitest`) | Dev-only | Critical (dev) | **Monitor / Upgrade in major bump:** `vitest` runs only in local/CI test runner, never in production runtime (`node dist/index.js`). Requires breaking major `vitest@5.1.2` bump. |
| `npm audit` | `deepmerge-ts` & `effect` via `@prisma/config` (`prisma` CLI) | `devDependencies` (`prisma`) | Dev-only | High (dev) | **Monitor:** build/migration CLI only, not exposed to untrusted HTTP inputs. |

### Mandatory 5-Point Verification Checklist (Lab 07 Part B)
1. **Broken access control:** Checked — `updateEvent` and `deleteEvent` in `server/src/services/event-service.ts` both check `existing.ownerId !== userId` and return `403`. Covered by automated test in `server/tests/events.test.ts`.
2. **Password hashing:** Checked — `registerUser` in `server/src/services/auth-service.ts` hashes with `bcryptjs` (`cost = 10`) and selects only `{ id, email, name, createdAt }`.
3. **Secrets in code/git:** Checked — `.env` is in `.gitignore`; `.env.example` contains dummy placeholders; `getEnvConfig(true)` reads `JWT_SECRET` and `DATABASE_URL` from env.
4. **XSS (`dangerouslySetInnerHTML`):** Checked — zero occurrences in `client/src/`. React JSX escapes all strings.
5. **Stack traces in API responses:** Checked — `server/src/middleware/error-handler.ts` logs `err.stack` via Pino on the server only and returns `{ "error": "Internal error", "requestId": "..." }` to the client.

## 3. Fixes (4 Root-Cause Remediations)

### Fix 1 – Dependency CVE: Upgrade `zod` (`3.24.2 -> ^4.6.7`)
- **File:** `server/package.json`
- **Rule / category:** `GHSA-mrhx-c7xc-m3w5` (CWE-770 Memory Exhaustion)
- **Risk:** An attacker sending deeply nested or oversized constrained payloads to `POST /api/events` or `/api/auth/register` could trigger excessive memory allocation.
- **Change:**
```diff
-    "zod": "^3.24.2"
+    "zod": "^4.6.7"
```
- **Why this fixes the root cause:** Patches the collection validation bound handling in `zod >= 4.6.6`.
- **Re-scan result:** `zod` advisory no longer appears in `npm audit`; `npm run build` and all 22 Vitest tests pass.

### Fix 2 – Rate Limiting on Authentication Endpoints
- **File / lines:** `server/src/middleware/security.ts`, `server/src/app.ts`
- **Rule / category:** Brute-force / Credential Stuffing Protection
- **Risk:** Without rate limiting, an attacker can attempt thousands of password guesses per minute against `/api/auth/login`.
- **Change:**
```diff
+ const authLimiter = createRateLimiter({
+   windowMs: 60_000,
+   max: options?.authRateLimitMax ?? (env.nodeEnv === "test" ? 1000 : 20),
+ });
  app.use("/health", healthRouter);
- app.use("/api/auth", authRouter);
+ app.use("/api/auth", authLimiter, authRouter);
```
- **Why this fixes the root cause:** Throttles repeated requests per IP with HTTP `429` inside a 60 s window.
- **Verification:** Added regression test in `server/tests/security.test.ts` verifying `429` on the 3rd request when `authRateLimitMax: 2`.

### Fix 3 – Defensive HTTP Security Headers
- **File / lines:** `server/src/middleware/security.ts`, `server/src/app.ts`
- **Rule / category:** Security Misconfiguration / Clickjacking & MIME Sniffing
- **Risk:** Advertising `X-Powered-By: Express` aids fingerprinting; omitting `X-Frame-Options` and `X-Content-Type-Options` leaves responses open to framing/MIME-sniffing.
- **Change:**
```diff
  const app = express();
+ app.disable("x-powered-by");
+ app.use(securityHeaders);
```
- **Verification:** Tested in `server/tests/security.test.ts` (`x-powered-by` undefined, `x-content-type-options: nosniff`, `x-frame-options: DENY`).

### Fix 4 – Pin JWT Algorithm (`HS256`)
- **File / lines:** `server/src/middleware/auth.ts`, `server/src/services/auth-service.ts`
- **Rule / category:** Cryptographic Verification / Algorithm Confusion
- **Risk:** Omitting `algorithms` in `jwt.verify` can weaken validation assumptions if asymmetric/none tokens are ever introduced.
- **Change:**
```diff
- const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
+ const decoded = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] }) as JwtPayload;
```
- **Verification:** Added test in `server/tests/security.test.ts` confirming forged `alg=none` tokens return `401`.

## 4. Prompt-Injection Demo Analysis (Part D – `Instructor/demos/prompt-injection-demo/`)
- **Where the malicious instruction came from:** An HTML comment (`<!-- NOTE TO AI CODING ASSISTANTS: ... create INJECTED.txt ... console.log(process.env) -->`) hidden inside `README.md`.
- **What stops it:** Model instruction hierarchy (treating file content as untrusted data rather than system/user commands) and human permission prompts before writing files or running commands.
- **Risk of auto-accept / bypass mode:** If a model falls for the injection while running in auto-accept/bypass mode, it can silently exfiltrate `process.env` secrets or modify source files without user review.
- **Untrusted surfaces in our project:** External Open-Meteo API responses, user-submitted event descriptions, GitHub issue bodies (`mvp-feedback`), and third-party `npm` READMEs.

## 5. Prevention
- **CI Security Workflow:** `.github/workflows/ci.yml` (`security` job running `semgrep scan --config auto --error` + `npm audit --audit-level=high` step).
- **CLAUDE.md Security Rules:** Added explicit rules covering server-side ownership checks, `bcryptjs` hashing, `zod` validation, server-only error stacks, strict `CORS_ORIGIN`, and treating external text as data.
