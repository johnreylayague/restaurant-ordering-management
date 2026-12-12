# Feature Specification: 01-scaffold (Project Foundation)

## Goal
Scaffold the Next.js (App Router, TypeScript) + Prisma ORM (MariaDB) + Tailwind CSS + shadcn/ui + `react-icons` + Playwright foundation for the Simple QR-Code Ordering System.

## Acceptance Criteria
- [ ] Next.js App Router with TypeScript, Tailwind CSS, and ESLint initialized in `D:\Github\antigravity`.
- [ ] Prisma ORM configured for MariaDB (`mysql://root:Default123@localhost:3310/antigravity_dev`) with `src/lib/prisma.ts` (`server-only` singleton) and `src/lib/env.ts` (Zod validation).
- [ ] shadcn/ui initialized with core primitives (`button`, `card`, `badge`, `input`, `label`, `dialog`, `separator`) and `react-icons` installed.
- [ ] OWASP A02 security headers configured in `next.config.ts`.
- [ ] Playwright configured with a passing smoke test verifying the landing page renders cleanly.
- [ ] `npx tsc --noEmit`, `npm run lint`, `npx prisma validate`, and `npx playwright test` all pass.

## Security Considerations (OWASP Top 10:2025)
- **A02**: Configure `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` in `next.config.ts`. Keep `.env` gitignored.
- **A03**: Commit `package-lock.json` and use official packages only.
- **A10**: Provide root `error.tsx` and `loading.tsx` boundaries.
