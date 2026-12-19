---
trigger: model_decision
description: OWASP Top 10:2025 security rules for auth, RBAC, input validation, headers, and error handling. Use when writing or reviewing code, Server Actions, Route Handlers, or Prisma queries.
---

# Security Rules (OWASP Top 10:2025)

All code, Server Actions, Route Handlers, and Prisma queries must comply with **OWASP Top 10:2025**. Treat the items below as a **minimum baseline, not an exhaustive list**—always apply broader OWASP 2025 best practices and search the web for current OWASP guidance whenever implementing security-sensitive flows or when unsure:

1. **A01:2025 – Broken Access Control (incl. SSRF)**
   - Enforce server-side authentication and authorization on every Server Action, Route Handler, and protected Server Component—never trust client-side checks alone.
   - **Action-Specific Permission Keys:** Give each Server Action / mutation function its own specific permission key matching its action verb (for example, `admin.seo.save` for `saveRouteSeoAction` and `admin.seo.reset` for `resetRouteSeoAction`) instead of sharing one broad `*.manage` permission across multiple distinct actions.
   - Validate and allowlist any user-supplied URLs before making server-side outbound requests (prevent SSRF).

2. **A02:2025 – Security Misconfiguration**
   - Configure secure HTTP headers in `next.config.*` (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).
   - Use least-privilege MySQL accounts and disable verbose stack traces in production.
   - Local dev `.env` files are accessible to the AI for development convenience, but **must stay gitignored** and **never contain production credentials**.

3. **A03:2025 – Software Supply Chain Failures**
   - Keep `package-lock.json` committed and up to date; run `npm audit` when adding dependencies.
   - Avoid unverified or abandoned npm packages.

4. **A04:2025 – Cryptographic Failures**
   - Hash passwords with strong algorithms (Argon2 or bcrypt); never store plaintext passwords or sensitive tokens.
   - Enforce TLS/HTTPS in transit and use cryptographically secure random generators (`crypto.randomBytes`).

5. **A05:2025 – Injection & Input Validation (XSS / SQLi)**
   - Use parameterized **Prisma ORM** queries; never concatenate user input into SQL or shell commands.
   - Use proper HTTP methods (`POST`/`PUT`/`PATCH`/`DELETE` for state changes—never `GET`) and validate all incoming request bodies, query params, and form inputs strictly on the server with Zod.
   - Enforce strict allowlist validation for every field (e.g., valid email format and allowed domains where applicable, length limits, numeric bounds, enums) and reject or sanitize dangerous HTML/script payloads (e.g., `<script>`, inline event handlers, `javascript:` URLs).
   - Avoid `dangerouslySetInnerHTML` unless content is strictly sanitized.

6. **A06:2025 – Insecure Design**
   - Enforce business-logic invariants (pricing, quotas, state transitions) and rate limiting on the server.

7. **A07:2025 – Authentication Failures**
   - Store session tokens in `HttpOnly`, `Secure`, `SameSite=Lax` (or `Strict`) cookies.
   - Implement brute-force protection / rate limiting on login and reset endpoints, and invalidate sessions on logout/password change.

8. **A08:2025 – Software or Data Integrity Failures**
   - Verify cryptographic signatures on incoming webhooks.
   - Never trust client-supplied prices, roles, or IDs without server-side verification.

9. **A09:2025 – Security Logging and Alerting Failures**
   - Log authentication failures, access-control denials, and critical mutations in a structured format.
   - Never log passwords, session tokens, or sensitive PII.

10. **A10:2025 – Mishandling of Exceptional Conditions**
    - Use explicit error handling and Next.js error boundaries (`error.tsx`).
    - Fail closed on auth/permission errors, and never leak raw Prisma/MySQL error details to the client.
