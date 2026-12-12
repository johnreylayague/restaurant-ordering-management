# Implementation Plan: 02-admin-auth

## Prisma / MySQL Changes
- Add `AdminUser` model to `prisma/schema.prisma`.
- Migration: `npx prisma migrate dev --name add_admin_user`
- Seed script: `prisma/seed.ts`

## Affected Files
- `[MODIFY]` `prisma/schema.prisma`
- `[NEW]` `prisma/seed.ts`
- `[NEW]` `src/lib/auth.ts` (`server-only` session signing, cookie read/write/clear, `requireAdmin()`, rate limiter)
- `[NEW]` `src/app/admin/login/actions.ts`, `src/app/admin/login/page.tsx`
- `[NEW]` `src/app/admin/layout.tsx`, `src/app/admin/page.tsx`
- `[NEW]` `tests/e2e/admin-auth.spec.ts`

## Verification Plan
- `npx prisma validate`, `npx prisma migrate dev`, `npx tsx prisma/seed.ts`
- `npx tsc --noEmit`, `npm run lint`, `npx playwright test`
