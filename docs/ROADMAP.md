# Project Roadmap — Restaurant Ordering & Management System

## Milestone Tracker

| # | Milestone | Dependencies | Status |
|---|---|---|---|
| **0** | Product & Architecture | None | **Completed** |
| **1** | Foundation & Design System | M0 | **Completed** |
| **2** | Authentication & RBAC | M1 | **Completed** |
| **3** | Menu & Catalog Management | M2 | **Completed** |
| **4** | Customer Ordering | M3 | **Completed** |
| **5** | POS & Table Management | M3 | **Completed** |
| **6** | Checkout & Centralized Order Engine | M4, M5 | **Completed** |
| **7** | Order Management & KDS | M6 | **Completed** |
| **8** | Payment Management (Cash + Placeholder Online) | M6, M7 | **Completed** |
| **9** | Inventory Management | M3, M7 | **Completed** |
| **10** | Fulfillment Management | M7 | **Completed** |
| **11** | Notifications & Reports | M8, M9, M10 | **Completed** |
| **12** | Production Readiness | M11 | **Completed** |

## Remaining Execution Plan (Phases 1–7)

Execute each phase sequentially, verifying with `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, and Playwright E2E tests before marking a phase/milestone **Completed**:

- **Phase 1 — Milestone 3 Completion (Admin Menu & Catalog CRUD UI)**
  - Route: `/admin/menu` (add link to `src/app/admin/layout.tsx`).
  - Wire up client dialogs/forms to `src/features/menu/actions/menu.actions.ts` for Categories, Products, Variants, Add-on Groups, Add-ons, and availability toggles.
- **Phase 2 — Milestones 4 & 6 (Customer Ordering, Cart & Checkout)**
  - Routes: `/menu`, `/cart`, `/checkout`, `/orders`, `/orders/[id]`, `/profile`.
  - Add `src/features/orders/actions/order.actions.ts` (wrapping `createOrder` & `initiateAndVerifyPlaceholderOnlinePayment`) and `src/features/customers/actions/address.actions.ts`.
  - Build customer menu browsing, product customization sheet, cart, saved addresses, checkout, and order tracking.
- **Phase 3 — Milestone 5 (POS & Table Management)**
  - Routes: `/admin/pos`, `/admin/tables`.
  - Add `src/features/tables/actions/table.actions.ts` and `src/features/payments/actions/payment.actions.ts`.
  - Replace `/admin/pos` placeholder with full POS order entry + cash payment recording, and build `/admin/tables` dining session grid.
- **Phase 4 — Milestone 7 (Order Management & KDS)**
  - Routes: `/admin/orders`, `/admin/kds`.
  - Add `src/features/orders/actions/lifecycle.actions.ts` wrapping `order-lifecycle.service.ts` with RBAC + audit logs.
  - Build `/admin/orders` management table (status transitions + refund modal) and replace `/admin/kds` placeholder with real-time kitchen ticket board.
- **Phase 5 — Milestones 8 & 9 (Payments & Inventory Management)**
  - Route: `/admin/inventory`.
  - Add `src/features/inventory/actions/inventory.actions.ts` wrapping `inventory.service.ts`.
  - Build ingredient stock table, low-stock badges, manual restock/adjustment modal, and recipe linking UI.
- **Phase 6 — Milestones 10 & 11 (Fulfillment, Customers, Staff/RBAC, Reports & Settings)**
  - Routes: `/admin/delivery`, `/admin/customers`, `/admin/staff`, `/admin/reports`, `/admin/settings`.
  - Build delivery dispatch/rider assignment, customer directory, staff role assignment, sales/inventory reports (`reports.service.ts`), and `RestaurantSettings` form.
  - Update `src/app/admin/layout.tsx` with permission-filtered navigation links to all admin modules.
- **Phase 7 — Milestone 12 (Final Verification & Production Readiness)**
  - Run `npx prisma validate`, `npx tsc --noEmit`, `npm run lint`, `npm run build` (zero CSS/PostCSS warnings), `npx vitest run`, and `npx playwright test`.
  - Record test evidence in `plans/` and mark all milestones **Completed** in this file.

## Milestone Breakdown

- **Milestone 0 — Product & Architecture**: Requirements, confirmed business decisions (MySQL, PHP currency, signed-in customer ordering, placeholder online payment, Better Auth), architecture, schema design, documentation.
- **Milestone 1 — Foundation & Design System**: Next.js App Router scaffold, TypeScript strict, Prisma 7 + MySQL (`PrismaMariaDb`), Tailwind CSS v4, shadcn/ui, `react-icons/lu`, design tokens, shared UI components, Customer & Admin shell layouts, Vitest + Playwright setup.
- **Milestone 2 — Authentication & RBAC**: Better Auth setup, sign-in/sign-up, customer & staff accounts, roles & permissions (`Admin`, `Manager`, `Cashier`, `Kitchen`, `Rider`, `Customer`), protected route middleware/guards, `AuditLog` service.
- **Milestone 3 — Menu & Catalog Management**: Categories, products, variants, add-on groups & add-ons, availability toggles, image handling, admin CRUD.
- **Milestone 4 — Customer Ordering**: Customer homepage, category/menu browsing, product customization modal/sheet, cart management, saved addresses.
- **Milestone 5 — POS & Table Management**: Dining tables, dining session lifecycle (open/attach orders/close), full-screen POS interface with fast item/customization selection and walk-in/registered customer support.
- **Milestone 6 — Checkout & Centralized Order Engine**: Unified transactional `createOrder` service for Website & POS, server-side pricing/tax/delivery calculation, unique order numbering, fulfillment selection.
- **Milestone 7 — Order Management & KDS**: Order acceptance/rejection, validated status transitions, `OrderStatusHistory`, dedicated KDS screen for kitchen staff with prep timers and priority queue.
- **Milestone 8 — Payment Management**: Cash payment recording, payment provider abstraction, placeholder online payment adapter with server-side verification flow, refunds with audit trail.
- **Milestone 9 — Inventory Management**: Ingredients, units of measurement, product/variant recipes, transactional stock reservations on order acceptance, commit on preparation start, release on pre-prep cancellation, manual adjustments, low-stock alerts.
- **Milestone 10 — Fulfillment Management**: Delivery dispatch/rider assignment, pickup readiness, dine-in session completion & table release.
- **Milestone 11 — Notifications & Reports**: In-app notifications, sales summaries, best-selling products, payment breakdowns, inventory valuation & movement reports.
- **Milestone 12 — Production Readiness**: OWASP Top 10:2025 audit, Core Web Vitals & N+1 query check, full Vitest & Playwright suite, backup strategy, deployment verification.
