---
name: commit
description: Use when staging changes and creating a clean, conventional Git commit after review and user approval.
---

# Commit Workflow

1. **Check Status**: Run `git status` and `git diff --stat` to verify only intended files are modified.
2. **Protect Secrets**: Confirm `.env` and any local credential files are NOT staged (`git status` must not show `.env` staged).
3. **Draft Message**: Use Conventional Commits format:
   - `<type>(<scope>): <concise imperative summary>`
   - Common types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `security`.
4. **Confirm & Commit**: Ask for user confirmation if not already approved, then stage specific files and commit cleanly.
5. **Verify**: Run `git log -1 --stat` to confirm the commit succeeded.
