# Database (MySQL + Prisma ORM)

> Status: Prep skeleton — update once `prisma/schema.prisma` is initialized.

## Conventions
- All database access uses **Prisma ORM** (`src/lib/prisma.ts`).
- Schema changes are managed via `npx prisma migrate dev`.
- All timestamps are stored in **UTC**.
- MySQL MCP server (`.agents/plugins/database/mcp_config.json`) is configured for dev-only inspection (`list,read,utility`) while Prisma owns schema/DDL migrations.
