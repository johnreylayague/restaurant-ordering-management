import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  PERMISSIONS,
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions";
import {
  getUserAccessiblePages,
  getUserEffectiveAccess,
} from "@/features/rbac/services/evaluator";

export interface AuthenticatedUserAccess {
  userId: string;
  email: string;
  name: string;
  roles: string[];
  permissions: Set<string>;
}

export const getCurrentUserAccess = cache(async (): Promise<AuthenticatedUserAccess | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isActive: true },
  });

  if (!dbUser || !dbUser.isActive) {
    return null;
  }

  const access = await getUserEffectiveAccess(session.user.id);

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    roles: access.roles,
    permissions: access.permissions,
  };
});

export async function requireActivePage(pathPattern: string): Promise<void> {
  const normalized = pathPattern.endsWith("/") && pathPattern.length > 1
    ? pathPattern.slice(0, -1)
    : pathPattern;
  const page = await prisma.page.findFirst({
    where: {
      pathPattern: { in: [pathPattern, normalized, `${normalized}/`] },
    },
    select: { isActive: true },
  });

  if (!page || !page.isActive) {
    notFound();
  }
}

export async function requireAuthenticatedUserAccess(
  redirectTo = "/sign-in",
  currentPath?: string,
): Promise<AuthenticatedUserAccess> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    const resolvedCurrentPath =
      currentPath ?? (await headers()).get("x-current-path") ?? undefined;
    if (
      resolvedCurrentPath &&
      resolvedCurrentPath.startsWith("/") &&
      !resolvedCurrentPath.startsWith("//")
    ) {
      const separator = redirectTo.includes("?") ? "&" : "?";
      redirect(
        `${redirectTo}${separator}next=${encodeURIComponent(resolvedCurrentPath)}`,
      );
    }
    redirect(redirectTo);
  }
  return userAccess;
}

async function resolveFirstAccessiblePortalPath(
  userId: string,
  portalPermission: PermissionCode,
  portalPrefix: string,
): Promise<string> {
  const pages = await getUserAccessiblePages(userId, portalPermission);
  const firstPage = pages.find(
    (page) =>
      (page.pathPattern === portalPrefix ||
        page.pathPattern.startsWith(`${portalPrefix}/`)) &&
      !page.pathPattern.includes("["),
  );
  return firstPage?.pathPattern ?? "/no-pages";
}

export interface AccessiblePortalOption {
  id: "admin" | "staff" | "customer";
  label: string;
  description: string;
  href: string;
}

export async function getAccessiblePortalOptions(
  userAccess: AuthenticatedUserAccess,
): Promise<AccessiblePortalOption[]> {
  const portals: AccessiblePortalOption[] = [];

  if (hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    const href = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      PERMISSIONS.ADMIN_ACCESS,
      "/admin",
    );
    portals.push({
      id: "admin",
      label: "Admin Portal",
      description: "Manage staff, RBAC, pages, and restaurant settings.",
      href,
    });
  }

  if (hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
    const href = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      PERMISSIONS.STAFF_ACCESS,
      "/staff",
    );
    portals.push({
      id: "staff",
      label: "Staff Portal",
      description: "Run daily operations across POS, KDS, orders, and delivery.",
      href,
    });
  }

  if (hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    portals.push({
      id: "customer",
      label: "Customer Portal",
      description: "Browse the menu, place orders, and track deliveries.",
      href: "/",
    });
  }

  return portals;
}

export async function redirectIfAuthenticated(): Promise<void> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    return;
  }

  const portals = await getAccessiblePortalOptions(userAccess);
  if (portals.length > 1) {
    redirect("/choose-portal");
  }

  if (portals.length === 1) {
    redirect(portals[0].href);
  }

  redirect("/");
}

export async function requirePermissionOrRedirect(
  permission: PermissionCode,
  unauthorizedRedirect = "/403",
  loginRedirect = "/sign-in",
  currentPath?: string,
): Promise<AuthenticatedUserAccess> {
  if (currentPath) {
    await requireActivePage(currentPath);
  }
  const userAccess = await requireAuthenticatedUserAccess(loginRedirect, currentPath);
  if (!hasPermission(userAccess.permissions, permission)) {
    redirect(unauthorizedRedirect);
  }
  return userAccess;
}

export async function assertPermission(
  permission: PermissionCode,
): Promise<AuthenticatedUserAccess> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  if (!hasPermission(userAccess.permissions, permission)) {
    throw new Error(`FORBIDDEN: Missing permission ${permission}.`);
  }
  return userAccess;
}
