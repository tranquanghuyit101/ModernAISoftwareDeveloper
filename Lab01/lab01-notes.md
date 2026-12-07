# Lab 01 Notes – From Prompt to Running App

## Part A – Vague Prompt Observations (`team-board-vague/`)
Prompt used: `make me a team task board app`

- **Technologies chosen:** Plain HTML5, CSS, and Vanilla JavaScript (no TypeScript, no React, no build step—chosen arbitrarily because the prompt gave zero stack constraints).
- **Files created:** 3 files (`index.html`, `style.css`, `app.js`).
- **What works:** Displays 3 columns (`To Do`, `Doing`, `Done`), allows adding a task and clicking "Next" to cycle its status.
- **What doesn't / missing features:**
  - Data is stored only in an in-memory array and is lost on page reload.
  - Empty tasks can be added (no validation).
  - No 80-character title limit, no assignee field, no created date, no delete button.
  - Uses `innerHTML` with raw `t.title` (XSS risk if user enters `<script>` or `<img onerror=...>`).
- **Unexpected commands/behaviour:** Without constraints, the agent makes silent architectural guesses (e.g., choosing vanilla JS vs. React or installing extra libraries) and skips validation/persistence.

---

## Part B – Structured Prompt Observations (`team-board-structured/`)
Constraints enforced: React + Vite + TypeScript, `localStorage`, 3 columns (`To do`, `Doing`, `Done`), `title` (required, max 80 chars), `assignee` (optional), `createdAt`, <= 5 source files (`types.ts`, `storage.ts`, `styles.css`, `App.tsx`, `main.tsx`), plain CSS only.

**3 edge cases handled:**
1. **Empty / whitespace-only title:** Trims input and shows `"Title is required."` (`role="alert"`) without adding a task.
2. **81-character title:** Checks `trimmedTitle.length > 80` on submit (intentional without `maxLength` truncation so users see the clear error message `"Title must be at most 80 characters."` when testing 81 chars).
3. **Page reload & corrupted `localStorage`:** `loadTasks()` parses inside `try/catch` and validates each item's shape (`id`, `title`, `status`, `createdAt`) before restoring state.

---

## Part C – Comparison & Hallucination Check

| Question | Vague prompt | Structured prompt |
|----------|-------------|-------------------|
| Stack chosen | Vanilla HTML/CSS/JS (unrequested) | React 19 + Vite 6 + TypeScript 5 + plain CSS (exact match) |
| Files created | 3 (`index.html`, `style.css`, `app.js`) | 5 source files under `src/` + config files |
| Requirements met (out of 5) | 1 / 5 (only basic 3-column board) | 5 / 5 (stack, persistence, 3 columns, task fields + validation, <= 5 source files) |
| Bugs you found | Lost on reload, allows empty titles, XSS via `innerHTML`, no delete/assignee | None after verification (`tsc -b && vite build` passed) |
| Fixes you had to ask for | Needed persistence, validation, React/TS rewrite | Minor polish only (e.g. showing character counter clearly) |

### React Version & Hallucination Check
- **Verified in `team-board-structured/package.json`:** `"react": "^19.0.0"`, `"react-dom": "^19.0.0"`.
- **Entry point used in `src/main.tsx`:** `createRoot(document.getElementById("root")!).render(...)` from `react-dom/client` (not legacy `ReactDOM.render`, which was deprecated in React 18 and removed in React 19).
- **Typical LLM hallucination / wrong assumption spotted when prompting without reading `package.json`:**
  - Agents trained on older codebases frequently claim a newly scaffolded React app uses **React 18** (`^18.2.0` / `^18.3.1`) or warn about `React.FC` / `defaultProps` when `package.json` actually resolves **React 19** (`^19.0.0`), where `ReactDOM.render`, `propTypes`, and `defaultProps` on function components are completely **removed** (not merely deprecated), and `useFormState` was renamed to `useActionState`. Always verify the exact installed version in `package.json` and `node_modules/react/package.json` rather than trusting an agent's memory.

---

## Exit Ticket (Session 1)
1. **One thing the agent did unasked (in vague prompt):** Chose vanilla HTML/JS without persistence and injected task titles via `innerHTML` instead of safe DOM text nodes or React JSX.
2. **Which of the 5 prompt rules made the biggest difference:** **Constraints** (specifying the exact tech stack, data fields, max 5 source files, and validation limits eliminated guesswork and produced production-grade TypeScript code on the first pass).
