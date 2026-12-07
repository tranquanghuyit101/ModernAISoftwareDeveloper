# Review Comparison Report – Team ByteCraft (Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- **PR reviewed:** `feat/us-04-weather-search` (~215 lines changed across `server/src/services/weather-service.ts`, `server/src/routes/events.ts`, `client/src/components/generated/EventCard.tsx`)
- **Human reviewers:** Vo Duc Thinh, Nguyen Minh Anh; **time spent:** 22 minutes
- **AI reviewer:** `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) + diff prompt; **time spent:** 2 minutes

## 2. Results
| # | Comment summary | Category | Found by | Valid? (Y/N) | Severity (H/M/L) |
|---|-----------------|----------|----------|--------------|------------------|
| 1 | `getEventWeatherAdvisory` lacked an `AbortController` timeout on external `fetch()`, risking hung requests | performance | Both | Y | H |
| 2 | `GET /api/events` search did not match `city` field, even though `PRD.md` US-04 lists city/location search | correctness | Human | Y | M |
| 3 | Weather button in `EventCard.tsx` showed on indoor events where forecast is unnecessary clutter | ux | Human | Y | L |
| 4 | `parsePositiveIntId` was duplicated in `routes/events.ts` and `routes/rsvps.ts` | readability | AI | Y | L |
| 5 | `res.status(200)` in `weather` fallback when Open-Meteo is down should use `503` (wrong: PRD specifies graceful fallback JSON so UI renders smoothly) | api-design | AI | N | L |
| 6 | Missing unit test covering external weather API network failure | tests | Both | Y | H |
| 7 | `optionalAuth` on `GET /api/events` does not reject missing Bearer token (false positive: Guests are allowed to browse per `PRD.md` section 2) | security | AI | N | M |
| 8 | `weather` badge in `EventCard` needed `role="status"` so screen readers announce loaded forecast | ux / a11y | Human | Y | M |

## 3. Summary numbers
- **Human comments:** 5 (valid: 5 / 100%)
- **AI comments:** 5 (valid: 3 / 60%, false positives: 2)
- **Overlap:** 2 comments found by both (#1 timeout, #6 missing failure test)
- **Categories where humans were better:** `correctness` vs. PRD requirements, `ux` & accessibility semantics.
- **Categories where AI was better:** `readability` (spotting duplicated helper across files) and fast mechanical checks (`tests`, `performance` timeouts).

## 4. Examples
- **One comment AI made that humans missed:**
  `[readability] server/src/routes/events.ts & rsvps.ts - parseEventId and parseId duplicate positive-integer route param parsing - extract shared parsePositiveIntId helper into server/src/lib/validation.ts.`
- **One comment humans made that AI missed:**
  `[correctness] server/src/services/event-service.ts - Search filter q only checked title/location/description and omitted city; PRD US-04 expects searching by location/city.`
- **One AI comment that was wrong (false positive):**
  `[security] server/src/routes/events.ts - optionalAuth allows unauthenticated GET /api/events.` *(Wrong because `docs/PRD.md` explicitly grants `Guest` read access to public events.)*

## 5. Our heuristics for trusting AI review
1. **Trust AI for mechanical & cross-file patterns** (missing timeouts, duplicated helpers, missing `zod` checks, unhandled `catch` blocks).
2. **Never trust AI on business rules or permissions without checking `docs/PRD.md`** — AI frequently flags intentional Guest access or soft-fallback designs as "bugs".
3. **Always complete human review before running AI review** so anchoring bias doesn't make reviewers skim over UX and acceptance criteria.
4. **Verify every AI security finding with a concrete exploit or test** before changing code.
