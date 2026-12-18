---
trigger: model_decision
description: Playwright and Vitest testing and verification rules. Use when writing, running, or debugging tests.
---

# Playwright Testing & Verification Rules

## E2E Verification
- Every user-facing feature must have **Playwright** tests covering the primary happy path and key edge/error cases.
- Prefer resilient locators (`getByRole`, `getByLabel`, `getByTestId`) over brittle CSS/XPath selectors.
- Keep tests independent and repeatable; avoid relying on leftover state from previous test runs or assuming a specific seeded item is still available.
- Treat CSS/PostCSS build warnings (e.g., Tailwind `@theme` parse warnings) as build failures and fix them immediately.
- Because `playwright.config.ts` serves the production build (`npm run start`), always run `npm run build` after modifying app code before running `npx playwright test`.
- For `<Select>` / combobox filters, assert that the trigger displays the human-readable label (never raw sentinel values or IDs) and wait for `getByRole("option").first()` to be visible before counting/clicking options.

## Loop Evidence
- Record test commands, pass/fail counts, and any failure screenshots/traces in `plans/<feature-slug>/test-results.md`.
- When a test fails, fix the root cause (not just the test assertion) and re-run until green before moving to the Review stage.
