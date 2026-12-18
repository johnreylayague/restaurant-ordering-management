---
trigger: always_on
---

# Subagent Delegation Rules

On every prompt, evaluate whether spawning one or more subagents will improve speed, focus, or quality, and delegate when it fits.

## When to Spawn Subagents
- **Use preset subagents when the task matches their role:**
  - `research` for broad codebase exploration or multi-file lookups.
  - `ui-builder` for Next.js App Router pages, feature components, and shadcn/ui views.
  - `qa-tester` for writing and running Vitest unit tests and Playwright E2E tests.
  - `code-reviewer` for auditing changes after features or sensitive edits.
  - `database-reviewer` for reviewing Prisma schema changes, migrations, and queries.
  - `rbac-reviewer` for reviewing auth, permissions, roles, groups, and route guards.
  - `image-generator` for creating or editing images.
- **When no preset subagent fits:**
  - Use `define_subagent` to create a custom, task-specific subagent with only the tools it needs, then invoke it.
  - Or use the `self` subagent for general work that benefits from an isolated context.
- **Run independent subagents in parallel** when multiple tasks do not depend on each other (for example, running `code-reviewer` and `rbac-reviewer` together).

## When to Handle Directly
- Skip spawning subagents for small, quick, or single-step tasks where delegation adds unnecessary overhead.
