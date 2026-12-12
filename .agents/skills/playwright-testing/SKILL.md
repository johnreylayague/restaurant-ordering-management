---
name: playwright-testing
description: Use when writing, running, or debugging Playwright E2E and browser verification tests.
---

# Playwright Testing Workflow

1. **Identify Scenarios** from `plans/<feature-slug>/spec.md` (happy path, validation errors, auth/access control boundaries).
2. **Write Tests** using resilient locators (`getByRole`, `getByLabel`, `getByTestId`) and isolated test data.
3. **Run Tests** with `npx playwright test` (or targeted spec file).
4. **Debug Failures** by inspecting traces/screenshots (`--trace on`), fixing the root cause in app code, and re-running.
5. **Log Results** in `plans/<feature-slug>/test-results.md` with exact commands and pass/fail status.
