import "server-only";
import { prisma } from "@/lib/prisma";
import {
  CODEBASE_PERMISSIONS,
  CORE_SYSTEM_PERMISSIONS,
  PERMISSIONS,
  RBAC_ERROR_CODES,
  ROLE_SLUGS,
  SYSTEM_PROTECTED_PATHS,
  SYSTEM_ROLE_SLUGS,
  type RbacErrorCode,
} from "@/features/rbac/constants/rbac.constants";

export class RbacPolicyError extends Error {
  public readonly code: RbacErrorCode;

  constructor(code: RbacErrorCode, message: string) {
    super(message);
    this.name = "RbacPolicyError";
    this.code = code;
  }
}

export function ensureRoleCanBeDeleted(slug: string): void {
  if (SYSTEM_ROLE_SLUGS.has(slug)) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_ROLE_PROTECTED,
      `System role "${slug}" cannot be deleted.`,
    );
  }
}

export function ensureRoleCanBeUpdated(
  currentSlug: string,
  newSlug?: string,
): void {
  if (SYSTEM_ROLE_SLUGS.has(currentSlug) && newSlug && newSlug !== currentSlug) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_ROLE_PROTECTED,
      `System role slug "${currentSlug}" cannot be renamed.`,
    );
  }
}

export function ensurePageCanBeDeleted(pathPattern: string): void {
  if (SYSTEM_PROTECTED_PATHS.has(pathPattern)) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
      `System page "${pathPattern}" cannot be deleted.`,
    );
  }
}

export function ensurePageCanBeUpdated(
  currentPathPattern: string,
  updates: { pathPattern?: string; isActive?: boolean },
): void {
  if (!SYSTEM_PROTECTED_PATHS.has(currentPathPattern)) return;

  if (updates.isActive === false) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
      `System page "${currentPathPattern}" cannot be deactivated.`,
    );
  }

  if (updates.pathPattern && updates.pathPattern !== currentPathPattern) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_PAGE_PROTECTED,
      `System page path "${currentPathPattern}" cannot be renamed.`,
    );
  }
}

export function ensurePermissionCanBeDeleted(code: string): void {
  if (CORE_SYSTEM_PERMISSIONS.has(code)) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SYSTEM_PERMISSION_PROTECTED,
      `Core system permission "${code}" cannot be deleted.`,
    );
  }
  if (CODEBASE_PERMISSIONS.has(code)) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.CODEBASE_PERMISSION_PROTECTED,
      `Codebase-defined permission "${code}" cannot be deleted.`,
    );
  }
}

export function ensurePermissionCanBeUpdated(
  currentCode: string,
  newCode?: string,
): void {
  if (
    newCode &&
    newCode !== currentCode &&
    (CORE_SYSTEM_PERMISSIONS.has(currentCode) ||
      CODEBASE_PERMISSIONS.has(currentCode))
  ) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.CODEBASE_PERMISSION_PROTECTED,
      `Permission code "${currentCode}" is locked by the codebase and cannot be renamed.`,
    );
  }
}

/**
 * Pure check ensuring the `admin` role always retains all CORE_SYSTEM_PERMISSIONS.
 */
export function ensureAdminCorePermissions(
  roleSlug: string,
  proposedPermissionCodes: Iterable<string>,
): void {
  if (roleSlug !== ROLE_SLUGS.ADMIN) return;

  const proposedSet = new Set(proposedPermissionCodes);
  const missing: string[] = [];
  for (const required of CORE_SYSTEM_PERMISSIONS) {
    if (!proposedSet.has(required)) {
      missing.push(required);
    }
  }

  if (missing.length > 0) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.ADMIN_CORE_PERMISSIONS_REQUIRED,
      `The admin role must retain core system permissions: ${missing.join(", ")}.`,
    );
  }
}

export async function validateRolePermissionsUpdate(
  role: { id: number; slug: string },
  permissionIds: number[],
): Promise<void> {
  if (role.slug !== ROLE_SLUGS.ADMIN) return;

  const perms = await prisma.permission.findMany({
    where: { id: { in: permissionIds } },
    select: { code: true },
  });
  ensureAdminCorePermissions(
    role.slug,
    perms.map((p) => p.code),
  );
}

/**
 * Returns true if at least one active user (optionally excluding `excludeUserId`)
 * holds `rbac.update` via direct role or group role.
 */
export async function hasActiveRbacManager(
  excludeUserId?: string,
): Promise<boolean> {
  const rbacPerm = await prisma.permission.findUnique({
    where: { code: PERMISSIONS.RBAC_UPDATE },
    select: { id: true },
  });
  if (!rbacPerm) return false;

  const whereExclude = excludeUserId ? { NOT: { id: excludeUserId } } : {};

  const managerCount = await prisma.user.count({
    where: {
      isActive: true,
      ...whereExclude,
      OR: [
        {
          userRoles: {
            some: {
              role: {
                rolePermissions: {
                  some: { permissionId: rbacPerm.id },
                },
              },
            },
          },
        },
        {
          userGroups: {
            some: {
              group: {
                groupRoles: {
                  some: {
                    role: {
                      rolePermissions: {
                        some: { permissionId: rbacPerm.id },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      ],
    },
  });

  return managerCount > 0;
}

/**
 * Pure policy check for user access updates to prevent self-lockout
 * and removing the last active RBAC manager.
 */
export function evaluateUserAccessLockout(params: {
  actorId: string;
  targetUserId: string;
  targetWillHaveRbacUpdate: boolean;
  otherActiveRbacManagerExists: boolean;
}): void {
  if (
    params.actorId === params.targetUserId &&
    !params.targetWillHaveRbacUpdate
  ) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
      "You cannot remove your own RBAC management access.",
    );
  }

  if (
    !params.targetWillHaveRbacUpdate &&
    !params.otherActiveRbacManagerExists
  ) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
      "Cannot remove RBAC management access from the last active RBAC manager.",
    );
  }
}

export async function validateUserAccessUpdate(
  actorId: string,
  targetUserId: string,
  proposedRoleIds: number[],
  proposedGroupIds: number[],
): Promise<void> {
  const [directRoles, groups] = await Promise.all([
    proposedRoleIds.length > 0
      ? prisma.role.findMany({
          where: { id: { in: proposedRoleIds } },
          include: {
            rolePermissions: {
              include: { permission: { select: { code: true } } },
            },
          },
        })
      : Promise.resolve([]),
    proposedGroupIds.length > 0
      ? prisma.group.findMany({
          where: { id: { in: proposedGroupIds } },
          include: {
            groupRoles: {
              include: {
                role: {
                  include: {
                    rolePermissions: {
                      include: { permission: { select: { code: true } } },
                    },
                  },
                },
              },
            },
          },
        })
      : Promise.resolve([]),
  ]);

  const proposedCodes = new Set<string>();
  for (const r of directRoles) {
    for (const rp of r.rolePermissions) {
      proposedCodes.add(rp.permission.code);
    }
  }
  for (const g of groups) {
    for (const gr of g.groupRoles) {
      for (const rp of gr.role.rolePermissions) {
        proposedCodes.add(rp.permission.code);
      }
    }
  }

  const targetWillHaveRbacUpdate = proposedCodes.has(PERMISSIONS.RBAC_UPDATE);
  const otherActiveRbacManagerExists = targetWillHaveRbacUpdate
    ? true
    : await hasActiveRbacManager(targetUserId);

  evaluateUserAccessLockout({
    actorId,
    targetUserId,
    targetWillHaveRbacUpdate,
    otherActiveRbacManagerExists,
  });
}

type PrismaTransactionClient = Parameters<
  Parameters<typeof prisma.$transaction>[0]
>[0];

export async function ensureRbacManagersRemainInTransaction(
  tx: PrismaTransactionClient,
  actorId: string,
): Promise<void> {
  const rbacPerm = await tx.permission.findUnique({
    where: { code: PERMISSIONS.RBAC_UPDATE },
    select: { id: true },
  });
  if (!rbacPerm) return;

  const rbacAccessFilter = {
    OR: [
      {
        userRoles: {
          some: {
            role: {
              rolePermissions: {
                some: { permissionId: rbacPerm.id },
              },
            },
          },
        },
      },
      {
        userGroups: {
          some: {
            group: {
              groupRoles: {
                some: {
                  role: {
                    rolePermissions: {
                      some: { permissionId: rbacPerm.id },
                    },
                  },
                },
              },
            },
          },
        },
      },
    ],
  };

  const [actorRetainsAccess, activeManagerCount] = await Promise.all([
    tx.user.count({
      where: {
        id: actorId,
        isActive: true,
        ...rbacAccessFilter,
      },
    }),
    tx.user.count({
      where: {
        isActive: true,
        ...rbacAccessFilter,
      },
    }),
  ]);

  if (actorRetainsAccess === 0) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
      "This change would remove your own RBAC management access.",
    );
  }

  if (activeManagerCount === 0) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
      "This change would leave no active RBAC managers.",
    );
  }
}
