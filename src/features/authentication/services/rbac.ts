import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions";

export interface AuthenticatedActor {
  userId: string;
  email: string;
  name: string;
  roles: string[];
  permissions: Set<string>;
}

export async function getCurrentActor(): Promise<AuthenticatedActor | null> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const userRoles = await prisma.userRole.findMany({
    where: { userId: session.user.id },
    include: {
      role: {
        include: {
          rolePermissions: {
            include: { permission: true },
          },
        },
      },
    },
  });

  const roles: string[] = [];
  const permissions = new Set<string>();

  for (const ur of userRoles) {
    roles.push(ur.role.slug);
    for (const rp of ur.role.rolePermissions) {
      permissions.add(rp.permission.code);
    }
  }

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    roles,
    permissions,
  };
}

export async function requireAuthenticatedActor(
  redirectTo = "/sign-in",
): Promise<AuthenticatedActor> {
  const actor = await getCurrentActor();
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
  const actor = await getCurrentActor();
  if (!actor) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  if (!hasPermission(actor.permissions, permission)) {
    throw new Error(`FORBIDDEN: Missing permission ${permission}.`);
  }
  return actor;
}
