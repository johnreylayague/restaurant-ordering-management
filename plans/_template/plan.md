# Implementation Plan: <Feature Name>

## Summary
High-level technical approach and architecture notes.

## Prisma / MySQL Changes
- Models / fields to add or update in `prisma/schema.prisma`:
- Migration name: `<descriptive_migration_name>`

## Affected Files
- `[NEW]` `src/...`
- `[MODIFY]` `src/...`

## UI & Components
- shadcn/ui components used:
- `react-icons` icons used:

## Verification Plan
- `npx tsc --noEmit`
- `npm run lint`
- `npx prisma validate`
- Playwright E2E specs: `tests/e2e/<feature>.spec.ts`
