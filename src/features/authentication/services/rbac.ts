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

export interface AuthenticatedActor {
  userId: string;
  email: string;
  name: string;
  roles: string[];
  permissions: Set<string>;
}

export const getCurrentUserAccess = cache(async (): Promise<AuthenticatedActor | null> => {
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

export async function requireAuthenticatedActor(
  redirectTo = "/sign-in",
): Promise<AuthenticatedActor> {
  const actor = await getCurrentUserAccess();
  if (!actor) {
    redirect(redirectTo);
  }
  return actor;
}

export async function requirePermissionOrRedirect(
  permission: PermissionCode,
  unauthorizedRedirect = "/",
): Promise<AuthenticatedActor> {
  const actor = await requireAuthenticatedActor("/sign-in");
  if (!hasPermission(actor.permissions, permission)) {
    redirect(unauthorizedRedirect);
  }
  return actor;
}

export async function assertPermission(
  permission: PermissionCode,
): Promise<AuthenticatedActor> {
  const actor = await getCurrentUserAccess();
  if (!actor) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  if (!hasPermission(actor.permissions, permission)) {
    throw new Error(`FORBIDDEN: Missing permission ${permission}.`);
  }
  return actor;
}
