---
name: commit
description: >-
  Inspect repository changes, stage files, generate Conventional Commit messages,
  and execute atomic git commits. Handles single-task commits or groups multi-concern
  changes into clean sequential atomic commits in a single execution. Use when the user
  asks to commit changes, make a commit, save work to git, or triggers /commit.
---

# Git Commit Skill

This skill safely stages changes, splits heterogeneous modifications into clean logical groups, generates conventional commit messages, and executes git commits sequentially.

## Workflow

```
[Inspect Status] ──> [Group Logical Commits] ──> [Sequential Stage & Commit] ──> [Verify & Report]
```

---

### Step 1: Inspect Repository Status

1. Run `git status -s` to view all modified, staged, deleted, and untracked files.
2. If the working tree is completely clean:
   - Notify the user: "Working tree is clean. Nothing to commit."
   - Stop execution.
3. Check what is currently staged:
   ```bash
   git diff --cached --stat
   ```
4. Check unstaged modifications:
   ```bash
   git diff --stat
   ```

---

### Step 2: Intelligent Logical Grouping (Atomic Commits)

Analyze all modified and relevant untracked files, ignoring temporary runtime artifacts (e.g. `__pycache__`, `.pytest_cache`, `.DS_Store`).

- **Homogeneous changes (Single concern)**:
  - If all changes belong to the current task or a single feature/fix/refactor, treat them as **1 commit group**.
- **Heterogeneous changes (Multiple independent concerns)**:
  - Automatically partition them into distinct **atomic commit groups** by scope and intent:
    1. **Feature / Core Domain Logic**: Models, migrations, constants, forms, views, services, and associated unit tests that belong to the same feature (e.g., `feat(rbac): ...`).
    2. **Refactoring / Cleanup**: Unrelated endpoint optimizations or code standardizations (e.g., `refactor(rbac): ...`).
    3. **Documentation**: Standalone specs, plans, guides in `docs/` or markdown notes (e.g., `docs(rbac): ...`).
    4. **Tests / Tooling**: End-to-end test suites, external integration scripts in `tests/`, or dev scripts (e.g., `test(rbac): ...` or `chore: ...`).

> [!NOTE]
> Do NOT prompt the user round-by-round to pick one file group at a time. Group them logically and execute the sequence in one seamless pass.

---

### Step 3: Determine Conventional Commit Message for Each Group

Format:
```text
<type>(<scope>): <subject>

[optional body: 1-3 bullet points]
```

#### Commit Types
- `feat`: A new user-facing feature or functionality
- `fix`: A bug fix or error resolution
- `refactor`: Code change that neither fixes a bug nor adds a feature (cleanup, restructuring)
- `perf`: Performance improvement
- `style`: Formatting, missing semicolons, whitespace (no logic change)
- `test`: Adding or updating tests
- `docs`: Documentation only changes
- `chore`: Tooling, build configuration, dependencies, agent skills/rules
- `ci`: CI/CD workflows and pipelines

#### Best Practices
1. **Imperative, present tense mood**: Use "add", "fix", "update", "remove", NOT "added", "fixes", "updated".
2. **Length limit**: Keep the title line strictly within 50 to 72 characters.
3. **No trailing punctuation**: Do NOT end the commit title with a period (`.`).
4. **Lowercase summary**: Start the subject after `<type>(<scope>): ` with a lowercase letter (unless proper noun or acronym).
5. **Scope**: Keep scope concise and focused on the affected module or component (e.g., `feat(auth):`, `chore(skills):`, `fix(ui):`). Omit scope if the change touches multiple unrelated areas.
6. **Breaking changes**: Append `!` before the colon (e.g., `feat(api)!: change response format`) and explain why in the body.

---

### Step 4: Execute Sequential Staging and Commits

For each logical group in sequence:

1. **Stage ONLY the files belonging to that group**:
   ```bash
   git add <path1> <path2> ...
   ```
2. **Safety check**: Verify no sensitive files (`.env`, secrets, credentials) are staged.
3. **Commit the staged group**:
   - Single-line:
     ```bash
     git commit -m "<type>(<scope>): <subject>"
     ```
   - Multi-line with body:
     ```bash
     git commit -m "<type>(<scope>): <subject>" -m "- Bullet 1`n- Bullet 2"
     ```
4. Repeat for the next group until all changes are committed cleanly.

> [!CAUTION]
> Never use `--no-verify` unless explicitly requested by the user. If pre-commit hooks or linters fail, report the error and address the root cause.

---

### Step 5: Verify and Report

1. Check the newly created commit(s):
   ```bash
   git log -<N> --oneline --stat
   ```
   *(where `<N>` is the number of commits executed in this run).*
2. Report the summary cleanly to the user in a consolidated format:
   - **List of commits created** (hash, conventional title, and files touched)
   - **Branch status** (ahead count against `origin/<branch>`)
3. **Do not push** to remote unless the user explicitly requested a push.
