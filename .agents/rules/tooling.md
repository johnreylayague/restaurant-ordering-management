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
