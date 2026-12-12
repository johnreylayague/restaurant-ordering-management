# Project Instructions

## Stack Contract
- **Framework**: Next.js (App Router, TypeScript)
- **Database & ORM**: MySQL via **Prisma ORM**
- **Styling & UI**: Tailwind CSS + **shadcn/ui**
- **Icons**: `react-icons`
- **Verification**: **Playwright** (E2E & browser verification)
- **Security Standard**: **OWASP Top 10:2025**

## Loop Engineering Workflow
Follow the 6-stage loop for every feature or non-trivial change:
1. **Specify** → `plans/<feature-slug>/spec.md`
2. **Plan** → `plans/<feature-slug>/plan.md`
3. **Implement** → Small, focused changes following existing architecture
4. **Test** → Typecheck, lint, Prisma validation, and Playwright E2E tests
5. **Fix** → Investigate failures, patch root causes, and re-run tests
6. **Review** → Inspect `git diff`, run OWASP Top 10:2025 checklist, and report results

## Before Coding
1. Inspect existing implementation, `prisma/schema.prisma`, and reusable components.
2. Check existing docs in `docs/` and active feature files in `plans/`.
3. Create or update `plans/<feature-slug>/spec.md` and `plan.md`.
4. Identify all affected files before making edits.

## After Coding
1. Run `npx tsc --noEmit` and `npm run lint` (once Next.js is initialized).
2. Run `npx prisma validate` and verify migration state if schema changed.
3. Run relevant **Playwright** tests and record results in `plans/<feature-slug>/test-results.md`.
4. Review `git diff` against **OWASP Top 10:2025** (`code-review` skill).
5. Report clearly what passed, what failed, and any follow-ups.

## Safety & Environment
- **Dev `.env` Access**: Full AI read/write access to local development `.env` is allowed (dev-only keys only). Never store production credentials in `.env` and never force-add `.env` to Git (`git add -f .env`).
- **Destructive Commands**: Never run destructive database commands (`prisma migrate reset --force`, `DROP DATABASE`, `DROP TABLE`), force pushes (`git push --force`), or deployments without explicit user approval.
- **Compliance**: Follow all rules in `.agents/rules/` (Next.js, Database, Testing, Security / OWASP Top 10:2025).
