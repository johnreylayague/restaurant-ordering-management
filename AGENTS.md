# AGENTS.md — Restaurant Ordering & Management System

This file defines the project-wide engineering standards, architectural constraints, and execution rules for all contributors and AI agents working on this repository.

## 1. Project Overview

Single-restaurant centralized ordering and management platform with two primary experiences sharing one unified domain engine:
- **Customer Portal** (`src/app/(customer)/`) — Menu browsing, product customization, cart, checkout (Delivery, Pickup, Dine-in), online/cash payments, order tracking, order history, profile & addresses.
- **Restaurant Management Portal** (`src/app/admin/`) — Dashboard, Order Management, POS (`/admin/pos`), Kitchen Display System (`/admin/kds`), Menu/Catalog, Ingredient Inventory & Recipes, Table & Dining Sessions, Delivery, Customers, Staff/RBAC, Reports, Settings.

## 2. Technology Stack (Locked)

- **Framework**: Next.js (App Router, TypeScript strict, Server Components by default)
- **Database & ORM**: **MySQL** + **Prisma 7** (`prisma@7`, `@prisma/client@7`, `@prisma/adapter-mariadb`, `prisma.config.ts`)
- **Authentication**: **Better Auth** (Prisma adapter, `HttpOnly`/`Secure`/`SameSite=Lax` cookies, RBAC)
- **Styling & UI**: Tailwind CSS v4 (`@tailwindcss/postcss`), `shadcn/ui` (official CLI), `react-icons` (`react-icons/lu`)
- **Validation & Forms**: Zod + React Hook Form
- **Testing**: Vitest (unit & integration) + Playwright (E2E & accessibility)
- **Currency & Locale**: Philippine Peso (`PHP`, `₱`), UTC timestamps in DB, `Asia/Manila` display formatting

## 3. Core Architecture & Domain Invariants

Detailed coding, database, security, UI, and testing standards live in `.agents/rules/`. In addition, every feature must preserve these domain invariants:

1. **Feature-Oriented Structure**: Keep all domain-specific code—components, services, actions, schemas, and utilities—inside `src/features/<domain>/` (not in `src/components/shared/`). Reserve `src/components/shared/` strictly for generic, domain-free UI primitives (such as theme toggles or empty states). When multiple portals (Customer, Staff, Admin) share the same domain UI or logic, build one reusable component or helper inside `src/features/<domain>/` instead of creating duplicate per-portal files. Keep presentation components free of business logic and direct Prisma calls.
2. **Centralized Order Engine**: Both Customer Portal and POS must create orders through the exact same transactional order service.
3. **Never Trust Client Pricing or Payment Redirects**: Always compute subtotals, discounts, tax, delivery fees, and totals on the server. Payment status is independent of order status and must be verified server-side.
4. **Transactional Inventory**: Use interactive Prisma `$transaction` and row-level locking (`SELECT ... FOR UPDATE`) for stock reservations, commits, and releases.
5. **Audit Critical Mutations**: Record critical administrative mutations in `AuditLog`.
6. **Database as Single Source of Truth**: Before creating a hardcoded list or registry in `src/` (such as routes, pages, categories, or settings), check `prisma/schema.prisma` first. If a table already stores that data (for example, `Page` / `rbac_page`), query the database instead of duplicating it in code.
7. **Consistent Behavior Across Portals**: Shared user-facing data, navigation, and UI behaviors must follow the same rules across all portals (Customer, Staff, Admin) unless a feature explicitly requires portal-specific differences.
8. **Keep Better Auth Tables Untouched**: Never add custom columns directly to Better Auth tables (`User`, `Session`, `Account`, `Verification`). Store extra user fields in a separate linked table (such as `UserProfile` or `CustomerProfile`).

## 4. Feature Loop Execution Rules

Every milestone is executed as one or more independently testable **Feature Loops**:
1. Requirement analysis & existing code inspection
2. Business rules & edge cases
3. Database schema & migration (`npx prisma validate`)
4. Backend services, Server Actions / Route Handlers, Zod schemas
5. Frontend UI (loading, empty, error states, responsive, accessible)
6. Unit & integration tests (Vitest)
7. End-to-end verification (Playwright)
8. Quality gates: `npm run check` (`db:validate`, `db:generate:if-changed`, `typecheck`, `lint`, `test`) and `npm run build` (zero CSS/PostCSS warnings)
9. Documentation updates (`docs/PRODUCT_MAP.md` when adding or changing portals/features)
10. Report changes and wait for user approval before proceeding to the next milestone.

## 5. Forbidden Actions

- Never implement multiple milestones at once or skip dependencies.
- Never claim tests passed without running them.
- Never commit `.env` or expose secrets in tracked files or logs. Modifying local `.env` is permitted when explicitly requested by the user.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
