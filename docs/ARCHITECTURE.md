# Architecture

> Status: Prep skeleton — update once the Next.js application is scaffolded.

## Tech Stack
- **Framework**: Next.js (App Router, TypeScript)
- **Database & ORM**: MySQL + Prisma ORM
- **Styling & UI**: Tailwind CSS + shadcn/ui
- **Icons**: `react-icons`
- **E2E Testing**: Playwright
- **Security Standard**: OWASP Top 10:2025

## Planned Directory Conventions
- `src/app/` — App Router pages, layouts, Route Handlers, Server Actions
- `src/components/ui/` — shadcn/ui primitives
- `src/lib/` — Shared utilities (including `prisma.ts` singleton, validation schemas)
- `prisma/` — `schema.prisma` and migrations
- `tests/e2e/` — Playwright E2E tests
- `plans/` — Per-feature `spec.md`, `plan.md`, and `test-results.md`
