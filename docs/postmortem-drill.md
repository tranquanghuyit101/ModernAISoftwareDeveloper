# Postmortem – Production CORS Misconfiguration Drill (blameless)

- **Date / duration:** Session 9 Drill (14 minutes) · **Severity:** SEV1
- **Detected by:** Manual browser test + DevTools network tab (CORS error) while `/health` returned 200

## Summary
During the Session 9 incident drill, all API calls from the Vercel frontend failed in the browser (`NetworkError` / blocked by CORS policy) while `GET /health` from curl continued returning `200 OK`. The team diagnosed a mismatched `CORS_ORIGIN` environment variable on Render within 6 minutes and restored service by updating `CORS_ORIGIN` to the exact Vercel origin without a trailing slash.

## Timeline
| Time | Event |
|------|-------|
| 10:02 | Fault injected on Render environment config (`CORS_ORIGIN` updated to include a trailing `/` / wrong preview domain) |
| 10:04 | Tester sees "Failed to load events" on the public frontend URL |
| 10:05 | Incident Lead declares SEV1; Investigator checks `GET /health` via curl -> `200 { "status": "ok", "db": "ok" }` |
| 10:07 | Browser DevTools console shows blocked `Access-Control-Allow-Origin` response; Pino logs on Render show `200` on `/health` and no `500` errors |
| 10:10 | Team feeds sanitized logs + `/health` output + recent env change hypothesis into coding agent; confirms `CORS_ORIGIN` exact-match comparison in `server/src/app.ts` |
| 10:13 | `CORS_ORIGIN` restored in Render dashboard and service restarted |
| 10:16 | Confirmed recovery on mobile phone: event list loads and RSVP succeeds |

## Root cause
`server/src/app.ts` validates `origin` against `env.corsOrigin` using strict string equality (`allowedOrigins.includes(origin)`). When `CORS_ORIGIN` was set with an outdated preview URL (or trailing slash), Express CORS rejected browser preflight/fetch origins even though the backend and PostgreSQL database were healthy.

## How we diagnosed it
1. Checked `GET /health` directly (eliminated DB/server-down hypotheses immediately).
2. Filtered Render JSON logs for `"level":50` (0 errors found -> ruled out unhandled 500s).
3. Inspected browser Network/Console tab -> identified missing `Access-Control-Allow-Origin` header.
4. Used the agent to inspect `server/src/app.ts` (`allowedOrigins`) and recommend normalizing trailing slashes on configured origins.

## Fix
1. Immediate mitigation: Restored the exact `CORS_ORIGIN` value in Render environment settings.
2. Permanent hardening: Normalized `CORS_ORIGIN` entries in `server/src/app.ts` / runbook checklist to document exact origin formatting (no trailing slash).

## Action items
| Action | Owner | Due |
|--------|-------|-----|
| Normalize trailing slashes when parsing `CORS_ORIGIN` | Pham Thu Ha | Before v1.0 tag |
| Add pre-demo smoke check script testing `/health` + `Origin` header | Tran Quoc Huy | Before Session 10 |
| Document CORS troubleshooting row in `docs/runbook.md` | Vo Duc Thinh | Done |
