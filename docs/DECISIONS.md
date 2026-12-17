# Architectural Decision Records (ADR)

## ADR-001: Database Engine — MySQL + Prisma 7
- **Date**: 2026-12-13
- **Status**: Accepted
- **Decision**: Use **MySQL** with **Prisma 7** (`@prisma/adapter-mariadb`, `PrismaMariaDb`, `prisma.config.ts`).
- **Rationale**: Aligns with the user's confirmation and existing workspace rules (`.agents/rules/database.md`) and MySQL MCP tooling.
- **Alternatives Considered**: PostgreSQL (initially in template prompt, superseded by user confirmation).

## ADR-002: Authentication — Better Auth
- **Date**: 2026-12-13
- **Status**: Accepted
- **Decision**: Use **Better Auth** with the Prisma adapter for customer and staff authentication.
- **Rationale**: First-class TypeScript & Next.js App Router support, native Prisma adapter, secure cookie sessions (`HttpOnly`, `Secure`, `SameSite=Lax`), and clean integration with custom RBAC (`Role`, `Permission`, `RolePermission`, `UserRole`).
- **Alternatives Considered**: Auth.js (v5 beta/maintenance transition).

## ADR-003: Currency & Tax Defaults — Philippine Peso (`PHP`)
- **Date**: 2026-12-13
- **Status**: Accepted
- **Decision**: Default currency is **PHP (`₱`)** with configurable tax settings in `RestaurantSettings` (default: 12% VAT-inclusive).
- **Rationale**: Matches target Philippine restaurant market while keeping tax rate/mode configurable for future business changes.

## ADR-004: Customer Ordering Authentication — Sign-In Required
- **Date**: 2026-12-13
- **Status**: Accepted
- **Decision**: Customers must be authenticated to place online orders (no anonymous guest checkout). POS staff can still create orders for walk-in customers without customer login.
- **Rationale**: Simplifies order history, saved addresses, accountability, and abuse prevention while keeping POS fast for walk-ins.

## ADR-005: Online Payment Provider — Placeholder Sandbox Adapter
- **Date**: 2026-12-13
- **Status**: Accepted
- **Decision**: Isolate online payments behind a `PaymentProvider` interface and ship a `PlaceholderOnlinePaymentProvider` (sandbox) in Milestone 8 until a real gateway (e.g., PayMongo, Stripe) is selected.
- **Rationale**: Enables full end-to-end testing of server-side payment verification, idempotency, and refunds without coupling to an unchosen vendor.


## ADR-006: Reserved URL Roots & Consistent Portal Menu Filtering
- **Date**: 2026-12-16
- **Status**: Accepted
- **Decision**:
  - Keep CMS pages at root URLs (`/about`) protected by `RESERVED_CMS_SLUGS` on both the CMS form and the RBAC Pages form (seeds exempt).
  - Customer header displays public pages with `showInNav = true` only; private customer pages (`portal.customer.access` + `showInNav = true`) are loaded dynamically into `UserMenu` and `MobileNav`.
  - Admin and Staff sidebars filter by `showInNav` and explicit portal nav permissions (`filterAccessiblePages` requires `navScopeKey` in `navPermissionCodes`) rather than URL prefix matching.
- **Rationale**: Prevents CMS/UI-created pages from colliding with reserved system routes, honors `showInNav` consistently across all portals, and removes URL-prefix guessing.
- **Alternatives Considered**: Moving CMS pages under a `/p/` prefix; adding a separate `portalScope` database column.
