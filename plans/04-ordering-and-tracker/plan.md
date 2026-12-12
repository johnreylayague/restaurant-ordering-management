# Implementation Plan: 04-ordering-and-tracker

## Prisma / MySQL Changes
- Add `OrderStatus` enum, `Order`, and `OrderItem` models to `prisma/schema.prisma`.
- Migration: `npx prisma migrate dev --name add_orders`

## Affected Files
- `[MODIFY]` `prisma/schema.prisma`
- `[NEW]` `src/app/menu/actions.ts`, `src/app/menu/menu-client.tsx`, `src/app/menu/page.tsx`
- `[NEW]` `src/app/orders/[code]/auto-refresh.tsx`, `src/app/orders/[code]/page.tsx`
- `[NEW]` `src/app/admin/orders/actions.ts`, `src/app/admin/orders/page.tsx`
- `[NEW]` `tests/e2e/ordering-flow.spec.ts`

## Verification Plan
- `npx prisma migrate dev`, `npx prisma validate`
- `npx tsc --noEmit`, `npm run lint`, `npx playwright test`, `npm run build`
