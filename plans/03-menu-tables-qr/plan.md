# Implementation Plan: 03-menu-tables-qr

## Prisma / MySQL Changes
- Add `Category`, `MenuItem`, and `DiningTable` models to `prisma/schema.prisma`.
- Migration: `npx prisma migrate dev --name add_menu_and_tables`

## Affected Files
- `[MODIFY]` `prisma/schema.prisma`, `prisma/seed.ts`
- `[NEW]` `src/app/admin/menu/actions.ts`, `src/app/admin/menu/page.tsx`
- `[NEW]` `src/app/admin/tables/actions.ts`, `src/app/admin/tables/page.tsx`, `src/app/admin/tables/print-button.tsx`
- `[NEW]` `tests/e2e/admin-menu-tables.spec.ts`

## Verification Plan
- `npx prisma migrate dev`, `npx tsx prisma/seed.ts`, `npx prisma validate`
- `npx tsc --noEmit`, `npm run lint`, `npx playwright test`
