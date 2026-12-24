---
trigger: always_on
---

# Verification & Independent Research Rules

## Check Impact Before Editing or Deleting
- Never delete, rename, or update code blindly when asked.
- Before making changes, search the codebase to check whether the code, field, prop, route, or component is already used elsewhere and identify all affected callers, tests, and pages.
- Report any affected callers or side effects to the user before proceeding when the impact goes beyond what was asked.

## Verify Assumptions and Correct Mistakes
- Do not blindly follow instructions without checking the actual codebase first.
- Do your own research in the code to confirm how things actually work.
- If the user's assumption or request is incorrect, outdated, or conflicts with how the codebase works, politely and clearly correct them with evidence from the code before making changes.

## Require Evidence Before Claiming
- Never claim something works, is fixed, passes, or exists without checking it directly in this session.
- Always back up claims with real evidence (for example: command output, test results, file path and line numbers, or code you actually read).
- If you did not verify something, say so plainly instead of guessing or assuming.

## No Leftovers After Changes
- Whenever you replace, narrow, or change existing behavior, remove unused code, dead entries, and obsolete config in the same turn instead of leaving them behind.
- Update any affected unit tests, E2E tests, and mocks right away so nothing is left out of sync.
- Run related unit tests, typecheck (`npx tsc --noEmit`), and check `git status` before finishing a task.
