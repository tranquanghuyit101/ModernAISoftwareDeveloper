---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
---
Run `npm test $ARGUMENTS`.

If all tests pass, reply with a one-line summary and stop.

If tests fail:
1. Summarise each failure in one line (test name -> reason).
2. Fix the SOURCE code under `server/src/` or `client/src/`. Do NOT edit files under `tests/`, `src/tests/`, or `e2e/`.
   If you believe a test is wrong, stop and explain why instead.
3. Run the tests again. Repeat at most 3 times.

Finish with: a table of failures and fixes, the files you changed, and anything you could not fix.
