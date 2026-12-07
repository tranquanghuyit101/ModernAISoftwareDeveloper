# AI Engineering Log – Vo Duc Thinh (Team ByteCraft)

### Session 8 – Cross-Team Code Review & Bug Hunt
- **Goal:** Conduct human review before AI review on a teammate's PR, compare findings empirically, and resolve all 5 `bug-hunt` bugs.
- **Key prompt(s):** `"Review git diff main...HEAD against docs/PRD.md and CLAUDE.md. Output [category] file:line - problem - suggested fix."`
- **What the agent did:** Produced categorized review comments and helped write failing regression tests for `Lab08_BugHunt`.
- **What I checked:** Verified each AI comment manually to eliminate false positives and confirmed all 8 `Lab08_BugHunt` tests pass.
- **What was wrong / what I changed:** Filtered out 1 AI false positive claiming `optionalAuth` needed a 401 return (it intentionally allows Guest browsing per `PRD.md`).
- **What I learned:** Humans catch PRD/business-logic mismatches best; AI excels at spotting missing null/edge-case checks and header/validation inconsistencies.

## Final Reflection (Session 10)
1. **Workflow evolution:** Learned to review diffs line by line rather than clicking approve on AI-generated code.
2. **Time saved vs. lost:** `code-reviewer` subagent cut first-pass review time in half; checking AI false positives still required reading `PRD.md`.
3. **Code ownership:** I own `docs/review-comparison.md`, `docs/bug-hunt.md`, and `client/src/components/generated/EventCard.tsx`.
4. **Personal rules:** (1) Review as a human before running AI review; (2) Tag every comment with category and suggested fix; (3) Verify AI findings against PRD; (4) Reproduce bugs with tests first.
