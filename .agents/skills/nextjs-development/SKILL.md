---
name: nextjs-development
description: Use when implementing or modifying Next.js App Router pages, Server Actions, Route Handlers, Tailwind/shadcn UI, or react-icons components.
---

# Next.js Development Workflow

1. **Inspect** existing routes (`src/app/`), shared components (`src/components/ui/`), and Prisma models.
2. **Design** Server Components by default; isolate interactive parts into minimal `"use client"` components.
3. **Validate** all Server Action and Route Handler inputs with Zod (or strict runtime validation) and enforce server-side authorization (OWASP A01/A05).
4. **Build UI** using Tailwind CSS utilities, shadcn/ui primitives, and tree-shakable `react-icons` subpath imports.
5. **Verify** with `npx tsc --noEmit`, `npm run lint`, and `npm run build` (or dev server check).
6. **Report** modified files and verification results.
