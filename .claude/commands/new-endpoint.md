---
description: Scaffold a new Express route + zod schema + service function + Supertest API tests following CLAUDE.md
argument-hint: <resource-name>
---
Create a new endpoint resource for `$ARGUMENTS` following `CLAUDE.md` and `docs/PRD.md`:

1. First propose a short plan (files to create/update, zod schema fields, ownership rules, test cases) and wait for approval.
2. Add business logic in `server/src/services/$ARGUMENTS-service.ts` without Express `req`/`res` objects.
3. Add route handlers in `server/src/routes/$ARGUMENTS.ts` with `zod` validation and `requireAuth` + ownership checks on mutations.
4. Register the router in `server/src/app.ts`.
5. Add API tests in `server/tests/$ARGUMENTS.test.ts` covering 400 validation, 401 unauthenticated, 403 forbidden, and 201/200 happy paths.
6. Run `npm test` and `npm run lint` to verify.
