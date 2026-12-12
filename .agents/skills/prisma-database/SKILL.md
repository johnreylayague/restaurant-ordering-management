---
name: prisma-database
description: Use when designing or modifying MySQL schemas, Prisma migrations, or Prisma ORM queries.
---

# Prisma & MySQL Database Workflow

1. **Inspect** `prisma/schema.prisma` and existing migrations in `prisma/migrations/`.
2. **Edit Schema** with UTC timestamps, explicit relations, unique constraints, and indexes.
3. **Validate** immediately with `npx prisma validate`.
4. **Migrate** locally using `npx prisma migrate dev --name <descriptive_name>` (never use `--force` reset without explicit user approval).
5. **Generate** the Prisma client (`npx prisma generate`) and verify TypeScript types (`npx tsc --noEmit`).
6. **Check Queries** for N+1 issues, missing pagination, and OWASP A05 (Injection) / A10 (error handling—never leak raw Prisma errors to clients).
