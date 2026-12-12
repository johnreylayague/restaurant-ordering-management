# Development & Loop Engineering Guide

## How to Run the Loop with `agy`
1. Start a feature by copying `plans/_template/` into `plans/<feature-slug>/`.
2. **Specify**: Fill in `spec.md` with goals, acceptance criteria, and OWASP 2025 notes.
3. **Plan**: Have `agy` inspect the codebase and write `plan.md` for approval.
4. **Implement**: Build incrementally following `.agents/rules/`.
5. **Test**: Run typecheck, lint, `prisma validate`, and Playwright tests; log results in `test-results.md`.
6. **Fix**: Patch failures and re-run until green.
7. **Review & Commit**: Run the `code-review` skill (OWASP Top 10:2025 audit), then commit with the `commit` skill.

## Local Environment
- Local `.env` is for **development keys only** (never production credentials) and must remain gitignored.
- Update `.agents/plugins/database/mcp_config.json` with your local MySQL connection string when ready to use the MySQL MCP server.
