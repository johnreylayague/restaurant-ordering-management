import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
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

  const access = await getUserEffectiveAccess(session.user.id);

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    roles: access.roles,
    permissions: access.permissions,
  };
});

export async function requireAuthenticatedUserAccess(
  redirectTo = "/sign-in",
): Promise<AuthenticatedUserAccess> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    redirect(redirectTo);
  }
  return userAccess;
}

export async function requirePermissionOrRedirect(
  permission: PermissionCode,
  unauthorizedRedirect = "/",
): Promise<AuthenticatedUserAccess> {
  const userAccess = await requireAuthenticatedUserAccess("/sign-in");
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
