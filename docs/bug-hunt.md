# Bug Hunt Notes – Session 8

> Workspace: `Labs_Solutions/Lab08_BugHunt/` (working copy of `Instructor/demos/bug-hunt/`)
> Method followed: **Reproduce -> Isolate -> Hypothesise -> Fix -> Regression test**

## Summary
- **Bugs found & fixed:** 5 / 5
- **Regression tests added:** 5 tests in `Lab08_BugHunt/tests/bugs.test.js` (plus 3 existing tests = 8 total passing)

---

## Bug 1 – Page 1 skips the first tasks (`GET /api/tasks?page=1&limit=3`)
- **Time spent:** 4 minutes
- **Reproduce:** `GET /api/tasks?page=1&limit=3` returned `"Buy snacks for meeting"` instead of `"Write PRD draft"`.
- **Isolate:** `src/app.js` pagination offset calculation.
- **Hypothesis:** `start = page * limit` treats `page` as 0-indexed (`1 * 3 = 3`), skipping the first 3 tasks.
- **Fix:** `const page = Math.max(1, Number(req.query.page || 1)); const start = (page - 1) * limit;`
- **Agent guess accurate?** Yes.

## Bug 2 – Search `q=write` finds only 1 task instead of 2
- **Time spent:** 3 minutes
- **Reproduce:** `GET /api/tasks?q=write` matched `"write test plan"` but missed `"Write PRD draft"`.
- **Isolate:** `src/app.js` `req.query.q` filter.
- **Hypothesis:** `t.title.includes(req.query.q)` is case-sensitive.
- **Fix:** Normalize both sides with `.toLowerCase()`.
- **Agent guess accurate?** Yes.

## Bug 3 – `?done=false` returns nothing / wrong tasks
- **Time spent:** 6 minutes
- **Reproduce:** `GET /api/tasks?done=false` returned 0 tasks even though unfinished tasks exist.
- **Isolate:** `src/app.js` `req.query.done` filter.
- **Hypothesis:** Query params arrive as strings; `Boolean("false")` evaluates to `true` in JavaScript because `"false"` is a non-empty string!
- **Fix:** Validate allowed values (`"true"` / `"false"`) and compare `const want = req.query.done === "true"`. Return `400` for invalid values.
- **Agent guess accurate?** **No (first guess wrong):** The agent initially suggested `t.done == req.query.done` (loose equality), which fails in JS because `false == "false"` is `false` (`Number("false")` is `NaN`). Rejecting loose coercion and explicitly parsing `"true"` / `"false"` fixed the root cause.

## Bug 4 – User 2 can delete User 1's task
- **Time spent:** 4 minutes
- **Reproduce:** `DELETE /api/tasks/1` with header `X-User-Id: 2` returned `204` and deleted User 1's task.
- **Isolate:** `src/app.js` `DELETE /api/tasks/:id` handler (unlike `PATCH`, it lacked an ownership check).
- **Hypothesis:** Missing `if (tasks[idx].ownerId !== req.userId) return res.status(403)...`.
- **Fix:** Added ownership check before `tasks.splice(idx, 1)` and a 403 regression test.
- **Agent guess accurate?** Yes.

## Bug 5 – Tags leak between tasks
- **Time spent:** 7 minutes
- **Reproduce:** Creating task 1 with `tags: ["urgent"]`, then task 2 without tags, caused task 2 to receive `["urgent"]`.
- **Isolate:** `src/store.js` `createTask`.
- **Hypothesis:** `Object.assign(DEFAULT_TASK, ...)` mutates the shared module-level `DEFAULT_TASK` object AND its `tags` array reference is shared across every shallow copy (`{ ...task }`).
- **Fix:** Construct a brand new object per call: `{ id: nextId++, title, ownerId, done: false, tags: [...(tags ?? [])] }` and delete `DEFAULT_TASK`.
- **Agent guess accurate?** **No (first guess wrong):** The agent first suggested only changing `{ ...task }` to `structuredClone(task)`, which still left `DEFAULT_TASK` mutated by `Object.assign`. Replacing `Object.assign(DEFAULT_TASK, ...)` with a fresh literal eliminated the shared state completely.
