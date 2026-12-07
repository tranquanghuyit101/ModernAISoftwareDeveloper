# AI Engineering Log – Nguyen Minh Anh (Team ByteCraft)

### Session 3 – US-01 & PRD Refinement
- **Goal:** Turn the problem statement into testable Given/When/Then acceptance criteria in `docs/PRD.md` and verify US-01 CRUD.
- **Key prompt(s):** `"Read docs/problem-statement.md. Act as a senior product manager. Interview us to write a PRD, max 10 questions, one at a time."`
- **What the agent did:** Asked targeted questions about user roles, capacity edge cases, and outdoor weather fallback, then drafted `docs/PRD.md`.
- **What I checked:** Cut 11 proposed stories down to 5 Must stories, rewrote vague criteria ("fast", "good error handling") into measurable assertions, and added an explicit Out of Scope list.
- **What was wrong / what I changed:** The agent initially included Stripe ticketing and club chat; I moved them to Out of Scope.
- **What I learned:** Using the agent as an interviewer exposes missing edge cases early, but humans must enforce scope discipline.

### Session 6 – Rapid UI & MVP Feedback
- **Goal:** Explore two layout options (table vs. responsive card grid) and turn MVP checkpoint feedback into actionable issues.
- **Key prompt(s):** `"Design the Event Feed screen for UniEvent in React + TypeScript with clean card layout and Vietnamese/campus sample events."`
- **What the agent did:** Generated two layout variants; we integrated the card grid and filter bar into `client/src/components/generated/`.
- **What I checked:** Verified mobile layout at 375 px and confirmed all actions hit real API endpoints instead of mock arrays.
- **What was wrong / what I changed:** Removed unused CSS classes and mock array imports left over by the generator.
- **What I learned:** Separate design exploration from real state management so generated UI never overwrites backend contracts.

## Final Reflection (Session 10)
1. **Workflow evolution:** Moved from ad-hoc prompting to spec-driven development where `docs/PRD.md` directly drives API routes and Vitest assertions.
2. **Time saved vs. lost:** Saved huge time drafting structured PRDs and UI components; lost time when acceptance criteria were ambiguous before adding Given/When/Then rules.
3. **Code ownership:** I own `docs/PRD.md`, `EventFiltersBar.tsx`, and the validation UX in `EventFormModal.tsx` and can explain every line.
4. **Personal rules:** (1) Keep specs testable; (2) Cut scope aggressively; (3) Never ship mock data; (4) Always review generated UI for accessibility.
