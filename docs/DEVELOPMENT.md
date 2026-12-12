# Development & Loop Engineering Guide

## How to Run the Loop with `agy`
1. Start a feature by copying `plans/_template/` into `plans/<feature-slug>/`.
2. **Specify**: Fill in `spec.md` with goals, acceptance criteria, and OWASP 2025 notes.
3. **Plan**: Have `agy` inspect the codebase and write `plan.md` for approval.
4. **Implement**: Build incrementally following `.agents/rules/`.
5. **Test**: Run typecheck, lint, `prisma validate`, and Playwright tests; log results in `test-results.md`.
6. **Fix**: Patch failures and re-run until green.
7. **Review & Commit**: Run the `code-review` skill (OWASP Top 10:2025 audit), then commit with the `commit` skill.

## Local Environment
- Local `.env` is for **development keys only** (never production credentials) and must remain gitignored.
- Update `.agents/plugins/database/mcp_config.json` with your local MySQL connection string when ready to use the MySQL MCP server.

---

## Prompt Playbook (Copy & Paste)

### Prompt 1 — Plan a Full Website (`/plan`)
Run this first whenever starting a new project or major roadmap:

```text
/plan I want to build a [e.g., Property Listing / Booking / Inventory] web app using our stack (Next.js App Router, MySQL + Prisma, Tailwind, shadcn/ui, react-icons, Playwright).

Core features:
- Login & Registration (email + password)
- RBAC with roles: [Admin, Staff, User]
- [Listings] with create, edit, delete, search, and pagination
- Dashboard showing summary stats and management tables

My local MySQL database is [e.g., mysql://root:password@localhost:3306/my_app_db].

Create a master milestone plan breaking this into ordered feature loops. Ask me any clarifying questions first before we start.
```

### Prompt 2 — Build Hands-Off End-to-End (`/goal`)
Run this after you approve the plan:

```text
/goal Plan is approved. Execute all milestones from start to finish using the loop-workflow skill (Specify → Plan → Implement → Test → Fix → Review) for each milestone.

Do not stop between milestones unless you are blocked. For every milestone, make sure `npx tsc --noEmit`, `npm run lint`, `npx prisma validate`, Playwright E2E tests, and the OWASP Top 10:2025 review all pass before moving to the next one. When everything is finished, give me a full walkthrough and how to run the app.
```

### Capturing Lessons (`/learn`)
Run `/learn` right after you correct `agy` or solve a tricky setup so it persists that rule for future tasks:

```text
/learn Remember the fix we just did so you don't repeat this mistake next time.
```

Or be explicit:
```text
/learn Always configure @tailwindcss/postcss in postcss.config.mjs and verify zero CSS warnings in next build.
```
