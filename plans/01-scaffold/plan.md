# Implementation Plan: 01-scaffold

## Affected Files
- `[NEW]` `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `postcss.config.mjs`
- `[NEW]` `.env` (gitignored, dev-only), `.env.example`
- `[NEW]` `prisma/schema.prisma`
- `[NEW]` `src/lib/env.ts`, `src/lib/prisma.ts`, `src/lib/utils.ts`
- `[NEW]` `src/components/ui/*` (shadcn/ui primitives)
- `[NEW]` `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/loading.tsx`, `src/app/error.tsx`
- `[NEW]` `playwright.config.ts`, `tests/e2e/smoke.spec.ts`

## Verification Plan
- `npx tsc --noEmit`
- `npm run lint`
- `npx prisma validate`
- `npx playwright test`
