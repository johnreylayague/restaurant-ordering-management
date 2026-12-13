# Feature Loop Execution Process

Development follows ordered, independently testable **Feature Loops**. A loop is never complete until it works end-to-end and passes all verification gates.

## 1. Standard Feature Loop Steps

1. **Requirement Analysis**: Confirm scope, user stories, and dependencies from `docs/ROADMAP.md` and `docs/PRODUCT.md`.
2. **Codebase Inspection**: Inspect existing schemas, services, and UI components before writing new code.
3. **Business Rules**: Define invariants, state transitions, permission checks, and edge cases.
4. **Database Changes**: Update `prisma/schema.prisma`, run `npx prisma validate`, and create a migration via `npx prisma migrate dev`.
5. **Backend Implementation**: Implement Zod schemas, domain services (`"server-only"`), Server Actions / Route Handlers, and audit logging.
6. **Frontend Implementation**: Build Server Components by default, Client Components only where interactive, including loading skeletons, empty states, and error boundaries.
7. **Unit & Integration Tests (Vitest)**: Test core business logic (pricing, state transitions, permissions, inventory math).
8. **End-to-End Verification (Playwright)**: Test happy paths, error cases, and accessibility using resilient role/label locators.
9. **Quality Gates**:
   - `npx tsc --noEmit` (zero errors)
   - `npm run lint` (zero errors)
   - `npx prisma validate` (valid)
   - `npm run build` (zero CSS/PostCSS warnings)
   - Vitest & Playwright suites green
10. **Documentation & Review**: Update `docs/ROADMAP.md` (and `docs/DATABASE.md` / `docs/DECISIONS.md` if applicable), run OWASP Top 10:2025 review, report results, and wait for user approval.

## 2. Acceptance Criteria Checklist

- [ ] All server mutations validate input with Zod and enforce Better Auth + RBAC.
- [ ] All monetary calculations happen strictly on the server in `PHP`.
- [ ] Critical multi-step writes use `prisma.$transaction`.
- [ ] UI is responsive, accessible (WCAG 2.2 AA), and handles loading/empty/error states.
- [ ] All automated tests executed and passing (never claimed without running).
