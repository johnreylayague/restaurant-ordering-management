# Test Results: Reserved URLs and Consistent Menu Filter

## Automated Quality Gates
- `npx vitest run`: **56 passed** (11 test files, including new tests for `filterAccessiblePages` portal-scope enforcement and `createPageSchema` / `isReservedPagePath` reserved-path validation).
- `npx tsc --noEmit`: **0 errors**.
- `npm run lint`: **0 errors**.
- `npx prisma validate`: **valid**.
- `npm run build`: **succeeded** (0 CSS/PostCSS warnings).

## Playwright E2E Verification
- `tests/e2e/cms-pages.spec.ts`: **passed** (admin creates draft, publishes with SEO & header link, and deletes CMS page).
- `tests/e2e/rbac.spec.ts` (management test): **passed**.
- `tests/e2e/staff-sidebar.spec.ts` (Admin & Manager after reseeding): **passed** (11 links for Admin, 10 links for Manager).
- Pre-existing unrelated E2E issues observed:
  - `tests/e2e/staff-sidebar.spec.ts` (Cashier): sign-in redirects to `/staff` instead of `/staff/pos`.
  - `tests/e2e/customer-nav.spec.ts`: Base UI dropdown menu item detached/unstable during rapid click in Playwright.
  - `tests/e2e/rbac.spec.ts` (revocation test): `/staff/reports` redirects to `/403` instead of `/staff`.
