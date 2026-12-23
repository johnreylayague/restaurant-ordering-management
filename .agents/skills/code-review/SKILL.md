---
name: code-review
description: Use before committing or merging to audit git diff for quality, regressions, and OWASP Top 10:2025 compliance.
---

# Code Review & OWASP Top 10:2025 Audit

1. **Inspect Diff**: Run `git status` and `git diff` to review every changed line.
2. **Type & Lint Check**: Confirm `npx tsc --noEmit`, `npm run lint`, and `npx prisma validate` pass.
3. **Test Coverage**: Confirm Playwright tests cover the new/modified behavior and pass.
4. **OWASP Top 10:2025 Checklist**:
   - **A01 Broken Access Control (incl. SSRF)**: Server-side authz on all actions/routes; outbound URLs allowlisted.
   - **A02 Security Misconfiguration**: Secure headers, `.env` gitignored, no prod secrets or debug leaks.
   - **A03 Supply Chain**: Lockfile updated, no unverified packages.
   - **A04 Cryptographic Failures**: Strong hashing/TLS, no plaintext secrets.
   - **A05 Injection**: Parameterized Prisma queries, strict input validation, no unsafe HTML injection.
   - **A06 Insecure Design**: Server-side invariants and rate limiting where needed.
   - **A07 Authentication Failures**: Secure cookies, session invalidation, brute-force protection.
   - **A08 Data Integrity**: Webhook signatures & server-side verification of client payloads.
   - **A09 Logging & Alerting**: Structured security logs without PII/secrets.
   - **A10 Exceptional Conditions**: Fail-closed error handling, no raw DB errors leaked to clients.
5. **Quality Checklist (`.agents/rules/quality.md`)**:
   - **WCAG 2.2 AA**: Semantic HTML, keyboard focus, ARIA labels on `react-icons` buttons.
   - **Performance**: `server-only` guards on DB/server helpers, `next/image`, explicit revalidation, no N+1 queries.
   - **Resilience & Env**: `loading.tsx`/`error.tsx` boundaries, Zod validation for inputs and env vars.
6. **Project Rules (`AGENTS.md` + `.agents/rules/*`)**:
   - RBAC permission check, Zod validation, and `AuditLog` on every admin Server Action.
   - No code comments, no inline arrow handlers in JSX, descriptive naming.
   - No magic strings (Rule of Two) and no legacy or backward-compatibility code.
   - Semantic theme tokens only, shadcn/ui primitives, `Link` for internal navigation.
   - Tables have `TableToolbar` and `PaginationControls`; views handle loading, empty, and error states.
   - New or modified client forms use `useForm` (React Hook Form) + `zodResolver` with a shared Zod schema (not manual per-field `useState`).
   - No broken UTF-8 / mojibake characters (e.g., `â€¢`, `â€”`, `â‚±`, `Â©`) in UI text, labels, or placeholders.
7. **Report**: Write in simple, everyday English (avoid slang or uncommon abbreviations like "nit"). Group findings by severity with `file:line`, the rule broken, and a suggested fix.
   - **Critical**: security, access control, data loss, broken behavior, failing gates.
   - **Warning**: rule violations or likely bugs to fix before merge.
   - **Minor (Optional)**: small style or cleanup suggestions.
   - End with gate results and a verdict: PASS, PASS WITH WARNINGS, or FAIL.
8. **Read-Only**: The reviewer reports only and never edits files.
9. **Re-Review Mode**: When given earlier findings, mark each as Fixed, Not fixed, or Regressed, check the fix diff for new Critical or Warning issues, and re-run the gates.
10. **Subagent**: Run as the `code-reviewer` agent (`.agents/agents/code-reviewer.md`).
