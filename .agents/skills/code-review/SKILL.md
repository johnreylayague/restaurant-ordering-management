---
name: code-review
description: Use before committing or merging to audit git diff for quality, regressions, and OWASP Top 10:2025 compliance.
---

# Code Review & OWASP Top 10:2025 Audit

1. **Inspect Diff**: Run `git status` and `git diff` to review every changed line.
2. **Type & Lint Check**: Confirm `npx tsc --noEmit`, `npm run lint`, and `npx prisma validate` pass.
3. **Test Coverage**: Confirm Playwright tests cover the new/modified behavior and pass in `test-results.md`.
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
6. **Report**: Summarize findings, risks, and pass/fail status clearly for user approval.
