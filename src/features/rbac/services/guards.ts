import "server-only";
import { NextResponse } from "next/server";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions";
import {
  getCurrentUserAccess,
  type AuthenticatedUserAccess,
} from "@/features/authentication/services/rbac";

const LOGIN_URL = "/sign-in";
const FORBIDDEN_URL = "/403";

/**
 * Returns raw and trailing-slash-normalized path candidates for Page lookups.
 */
export function normalizePathCandidates(pathname: string): string[] {
  const trimmed = pathname.trim() || "/";
  if (trimmed === "/") {
    return ["/"];
  }
  const withoutTrailing = trimmed.endsWith("/")
    ? trimmed.slice(0, -1)
    : trimmed;
  const withTrailing = `${withoutTrailing}/`;
  return withoutTrailing === trimmed
    ? [trimmed, withTrailing]
    : [trimmed, withoutTrailing];
}

export type ActionPermissionResult =
  | { userAccess: AuthenticatedUserAccess; error?: never }
  | { userAccess?: never; error: NextResponse };

/**
 * API / Route Handler guard matching RBAC_ARCHITECTURE.md Section 4.
 * - 401 when unauthenticated
 * - 403 when missing `permissionKey`
 */
export async function requireActionPermission(
  permissionKey: PermissionCode,
): Promise<ActionPermissionResult> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    return {
      error: NextResponse.json(
        {
          success: false,
          error: "Authentication required. Please sign in.",
          login_url: LOGIN_URL,
        },
        { status: 401 },
      ),
    };
  }

  if (!hasPermission(userAccess.permissions, permissionKey)) {
    return {
      error: NextResponse.json(
        {
          success: false,
          error: `Permission denied: '${permissionKey}' is required to perform this action.`,
        },
        { status: 403 },
      ),
    };
  }

  return { userAccess };
}

/**
 * SSR Page guard matching RBAC_ARCHITECTURE.md Section 4:
 * 1. If a matching `Page` exists and `isActive === false` -> `notFound()` (404)
 * 2. If unauthenticated -> `redirect("/sign-in?next=...")`
 * 3. If missing `permissionKey` -> `redirect("/403")`
 */
export async function requirePagePermission(
  permissionKey: PermissionCode,
  pathname: string,
  search = "",
): Promise<AuthenticatedUserAccess> {
  const candidates = normalizePathCandidates(pathname);
  const page = await prisma.page.findFirst({
    where: { pathPattern: { in: candidates } },
    select: { isActive: true },
  });

  if (page && !page.isActive) {
    notFound();
  }

  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    const normalizedSearch =
      search && !search.startsWith("?") ? `?${search}` : search;
    const nextPath = `${pathname}${normalizedSearch}`;
    redirect(`${LOGIN_URL}?next=${encodeURIComponent(nextPath)}`);
  }

  if (!hasPermission(userAccess.permissions, permissionKey)) {
    redirect(FORBIDDEN_URL);
  }

  return userAccess;
}

/**
 * Public Page guard matching RBAC_ARCHITECTURE.md Section 4:
 * If `pathname` (raw or trailing-slash-normalized) matches an inactive `Page` -> `notFound()`.
 */
export async function requireActivePage(pathname: string): Promise<void> {
  const candidates = normalizePathCandidates(pathname);
  const page = await prisma.page.findFirst({
    where: { pathPattern: { in: candidates } },
    select: { isActive: true },
  });

  if (page && !page.isActive) {
    notFound();
  }
}
