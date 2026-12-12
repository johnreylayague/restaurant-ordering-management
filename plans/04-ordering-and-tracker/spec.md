# Feature Specification: 04-ordering-and-tracker

## Goal
Enable customers to scan a table QR code (`/menu?table=<number>`), browse the menu, add items to cart, place a pay-at-counter order, and track its live status (`/orders/[code]`), while the admin manages incoming orders in `/admin/orders`.

## Acceptance Criteria
- [ ] Prisma `Order` and `OrderItem` models migrated to MariaDB (`antigravity_dev`).
- [ ] `/menu?table=<number>` displays categories, search, available items, cart, and order submission without requiring login.
- [ ] Order totals and unit prices are computed strictly server-side from `MenuItem` records (never trusting client prices — OWASP A08).
- [ ] `/orders/[code]` displays live order status (`PENDING → PREPARING → READY → SERVED`) with auto-refresh polling.
- [ ] `/admin/orders` (protected by `requireAdmin()`) shows summary stats and one-click status transitions.
- [ ] End-to-end Playwright test verifies the full customer-to-admin-to-customer order lifecycle.

## Security Considerations (OWASP Top 10:2025)
- **A01**: `/admin/orders` and status update Server Action enforce `requireAdmin()`.
- **A05**: Zod validates `tableNumber`, `items[]` (`menuItemId`, `quantity`), `customerNote`, and `status`.
- **A08**: Server fetches `MenuItem.priceCents` and `available` from Prisma inside `prisma.$transaction` and ignores any client-supplied prices.
- **A10**: Missing order codes return Next.js `notFound()`.
