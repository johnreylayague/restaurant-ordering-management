# Feature Specification: 03-menu-tables-qr

## Goal
Allow the admin to manage menu categories, menu items (name, description, price, availability), and dining tables with scannable/printable QR codes linking to `/menu?table=<number>`.

## Acceptance Criteria
- [ ] Prisma models `Category`, `MenuItem`, and `DiningTable` migrated to MariaDB (`antigravity_dev`).
- [ ] `/admin/menu` supports adding categories, adding menu items, toggling item availability, and deleting items.
- [ ] `/admin/tables` supports adding/deleting tables and renders a real scannable QR code (`qrcode`) for each table linking to `/menu?table=<number>`.
- [ ] All admin pages and Server Actions enforce `requireAdmin()` and Zod validation.
- [ ] Playwright E2E tests verify creating a menu item, toggling availability, creating a table, and rendering its QR code.

## Security Considerations (OWASP Top 10:2025)
- **A01**: Every Server Action calls `await requireAdmin()` before touching Prisma.
- **A05**: All form inputs (names, prices, table numbers) validated with Zod; parameterized Prisma queries only.
- **A10**: Graceful handling of duplicate table numbers or category names without leaking raw DB errors.
