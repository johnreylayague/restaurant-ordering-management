---
name: loop-workflow
description: Use when starting or running a structured feature development loop (Specify, Plan, Implement, Test, Fix, Review).
---

# Loop Engineering Workflow

Follow this 6-stage loop for every feature or non-trivial change:

1. **Specify (`plans/<feature-slug>/spec.md`)**
   - Copy from `plans/_template/spec.md`.
   - Define user stories, acceptance criteria, edge cases, security/OWASP considerations, and out-of-scope items.

2. **Plan (`plans/<feature-slug>/plan.md`)**
   - Copy from `plans/_template/plan.md`.
   - Inspect existing code, Prisma schema, and shadcn/ui components.
   - List exact files to create/modify, schema migrations, and Playwright test scenarios.
   - Get user approval before implementing.

3. **Implement**
   - Build in small, focused increments following `.agents/rules/` (Next.js, Prisma, Security).
   - Reuse existing helpers and UI components.

4. **Test (`plans/<feature-slug>/test-results.md`)**
   - Copy from `plans/_template/test-results.md`.
   - Run `npx tsc --noEmit`, `npm run lint`, `npx prisma validate`, and Playwright E2E tests.
   - Record commands, pass/fail output, and any screenshots/traces.

5. **Fix**
   - Investigate root causes of any failures, apply minimal fixes, and re-run tests until all checks pass.

6. **Review**
   - Run the `code-review` skill (`git diff` + OWASP Top 10:2025 audit).
   - Present a clear summary and wait for user approval before committing (`commit` skill).
