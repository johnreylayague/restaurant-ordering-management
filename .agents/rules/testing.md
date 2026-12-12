---
trigger: always_on
---

# Playwright Testing & Verification Rules

## E2E Verification
- Every user-facing feature must have **Playwright** tests covering the primary happy path and key edge/error cases.
- Prefer resilient locators (`getByRole`, `getByLabel`, `getByTestId`) over brittle CSS/XPath selectors.
- Keep tests independent and repeatable; avoid relying on leftover state from previous test runs or assuming a specific seeded item is still available.
- Treat CSS/PostCSS build warnings (e.g., Tailwind `@theme` parse warnings) as build failures and fix them immediately.

## Loop Evidence
- Record test commands, pass/fail counts, and any failure screenshots/traces in `plans/<feature-slug>/test-results.md`.
- When a test fails, fix the root cause (not just the test assertion) and re-run until green before moving to the Review stage.
