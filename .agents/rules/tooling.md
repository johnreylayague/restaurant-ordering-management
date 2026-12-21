---
trigger: always_on
---

# Tool & MCP Usage Rules

## Explicit Fallback Reporting
- Whenever a configured tool, MCP server, or integration fails (e.g., connection error, auth failure, stale config, missing binary) and you decide to fall back to another tool or workaround (e.g., `docker exec`, raw CLI, alternate command), **explicitly inform the user**.
- State:
  1. **What failed** (the configured tool/MCP and the error or reason).
  2. **What fallback was used** instead.
  3. **How to fix or reload** the configured tool if known.
- Never silently switch away from a user-configured tool without telling them.

## Safe File Editing (Encoding & Section Order)
- When adding entries to structured files (such as `.env`, configs, or registries), match the existing section order and formatting (for example, compare against `.env.example`) instead of appending blindly to the end of the file.
- Never rewrite files containing UTF-8 characters using Windows PowerShell 5.1 `Get-Content` / `Set-Content` (it can corrupt characters like `—` into `â€”`). Use `edit_file`, `write_file`, or Node.js (`fs.readFileSync` / `fs.writeFileSync` with `'utf8'`) instead.
