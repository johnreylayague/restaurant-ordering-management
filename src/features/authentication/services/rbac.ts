import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions";
import { getUserEffectiveAccess } from "@/features/rbac/services/evaluator";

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
    if (currentPath && currentPath.startsWith("/") && !currentPath.startsWith("//")) {
      const separator = redirectTo.includes("?") ? "&" : "?";
      redirect(`${redirectTo}${separator}next=${encodeURIComponent(currentPath)}`);
    }
    redirect(redirectTo);
  }
  return userAccess;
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
