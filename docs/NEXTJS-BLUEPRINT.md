# My Next.js App Blueprint (Prompt Template)

Use these standards when building this Next.js app:

## 1. Clean Folder Organization
- Keep `src/app/` strictly for pages, layouts, loading states, and error states.
- Organize business features inside `src/features/<feature-name>/` (each with its own `actions/`, `components/`, `schemas/`, and `services/`).
- Put reusable UI components in `src/components/ui/` (`shadcn/ui`) and `src/components/shared/`.
- Put shared setup files (database, auth, env validation, logging) in `src/lib/`.

## 2. Modern Theme & UI
- Use **`shadcn/ui`** for all UI controls (buttons, inputs, dropdowns, checkboxes, dialogs, cards, tables)—do not use plain browser `<select>` or `<input type="checkbox">` elements.
- Do **not** use the plain black-and-white default `shadcn/ui` look. Add a clean, cohesive brand color palette (light and dark mode) that feels alive without being too loud.
- Add a **Light / Dark / System theme toggle** in the header of every portal.
- Make sure dropdown triggers always display readable names (never raw database IDs).

## 3. Navigation & User Experience
- **Header (Logged-out vs. Logged-in)**:
  - When signed out, show **Sign in** and **Sign up** buttons.
  - When signed in, hide Sign in / Sign up and show a **User Dropdown** with their name, **Profile**, **Orders** (or account page), and **Sign out**.
  - Only show Staff/Admin portal links to users who have permission to access them.
- **Sidebar**:
  - Highlight the currently active page in the sidebar so the user always knows where they are.
- **Separate Login & Portals per User Type**:
  - **Customer**: `/sign-in` → customer portal
  - **Staff**: `/staff/sign-in` → `/staff/*` (day-to-day operations, redirecting each staff role to their main screen)
  - **Admin**: `/admin/sign-in` → `/admin/*` (Staff & Roles/RBAC management)
  - Include seeded demo accounts with quick-fill buttons on the login screens for easy testing.

## 4. Quality & Safety
- Protect all private pages and actions on the server by role/permission, validate all inputs, and show friendly error messages (never raw database errors).
- Before finishing, make sure TypeScript, ESLint, production build, and Playwright tests all pass with zero warnings.
