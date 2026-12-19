---
trigger: glob
globs: "prisma/**, src/**/services/**, src/lib/prisma.ts, src/lib/auth.ts"
description: Prisma 7, MySQL schema, migrations, seeding, and data modeling rules.
---

# Database & Prisma ORM (MySQL) Rules

## Prisma First (Prisma 7)
- Use **Prisma 7** (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-mariadb`) with `prisma.config.ts` (`defineConfig` + `DATABASE_URL`) and **never** put `url = env("DATABASE_URL")` inside `prisma/schema.prisma`.
- Perform all database access through **Prisma ORM** using a shared singleton client (`src/lib/prisma.ts`) initialized with `PrismaMariaDb`.
- Do not add Prisma queries or `databaseHooks` in `src/lib/auth.ts` unless explicitly needed; keep `src/lib/auth.ts` limited to Better Auth configuration and handle user creation side effects (such as role assignment) in the calling service or Server Action.
- Do not use raw SQL (`$queryRawUnsafe`, `$executeRawUnsafe`) unless explicitly approved; if raw SQL is ever required, use parameterized `$queryRaw` tagged templates only.

## Schema & Migrations
- Manage all schema changes in `prisma/schema.prisma` and apply them via Prisma migrations (`npx prisma migrate dev`).
- Run `npx prisma validate` after every schema edit.

## Seeding
- Keep all seed-only data (such as initial descriptions, default role-permission maps, seed labels, and sample records) inside `prisma/seed.ts` (or `prisma/`). Never place seed-only data in `src/` application files.
- `prisma/seed.ts` may import canonical runtime constants or types (such as `PERMISSIONS` or `RoleSlug`) when needed to stay in sync, but data whose only purpose is inserting initial rows belongs strictly in the seed file.

## Data Modeling
- **Database as Single Source of Truth:** Before creating a hardcoded list or registry in `src/` (such as routes, pages, categories, or settings), check `prisma/schema.prisma` first. If a table already stores that data (for example, `Page` / `rbac_page`), query the database instead of duplicating it in code.
- Use auto-incrementing integer primary keys (`Int @id @default(autoincrement())`) for all custom application tables (excluding singleton tables like `RestaurantSettings` and composite join tables). Do not use `String` / `VARCHAR` (`cuid()` / `uuid()`) primary keys on custom tables—only third-party package tables (such as Better Auth's `user`, `session`, `account`, and `verification` tables) may keep their package-managed string IDs.
- Store all timestamps in **UTC** (`DateTime @default(now())`, `@updatedAt`).
- Define explicit foreign-key relations, unique constraints, and indexes for frequently queried columns.
- Use transactions (`prisma.$transaction`) for multi-step mutations that must succeed or fail atomically.
