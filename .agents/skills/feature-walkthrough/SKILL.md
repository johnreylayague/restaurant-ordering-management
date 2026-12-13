---
name: feature-walkthrough
description: Use when the user asks to review, explain, or walk through how a page, route, or feature is built—covering packages, tools, folder structure, functions, imports, and a visual diagram in a brief format.
---

# Feature & Page Walkthrough

When asked to review or explain how a specific page, route, or feature is implemented, inspect the relevant files first and present a **brief, scannable breakdown** in the following structure:

## 1. Visual Architecture & Flow
- Include a concise **Mermaid diagram** (`flowchart TD` or `flowchart LR`) showing the end-to-end request, component, validation, action/API, and database/redirect flow.
- Quote node labels that contain parentheses, brackets, or special characters (e.g., `A["SignInForm (Client)"]`).

## 2. Folder Structure
- Show a compact `text` tree of only the files directly involved in the feature (routes, layouts, components, schemas, server actions, services, and lib helpers) with short inline comments.

## 3. Packages & Tools Used
- Provide a compact Markdown table with columns: **Category**, **Package / Tool**, and **Purpose**.
- Only list packages and tools actually imported or used by the reviewed feature.

## 4. Key Files, Functions & Imports
- Group by layer (e.g., **Layout & Page**, **UI Components**, **Validation & Server Actions**, **Services / Lib**).
- For each file:
  - Link to it using clickable `file:///` Markdown links.
  - Name the exported components/functions and key imports.
  - Summarize its responsibility in 1–2 concise lines.

## Guidelines
- **Stay brief**: Avoid pasting large code blocks or repeating file contents verbatim.
- **Verify against code**: Always read the actual files before summarizing—never guess imports, packages, or routes.
- **Offer next steps**: End with a one-line prompt asking which page, feature, or layer the user wants to review next.
