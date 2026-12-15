import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";

export interface EvaluatablePage {
  id: number;
  pathPattern: string;
  displayName: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  isPublic: boolean;
  showInNav: boolean;
  icon: string | null;
  requiredPermissionCode: string | null;
  parentIds: number[];
  navPermissionCodes: string[];
}

export interface NavTreeNode {
  id: number;
  pathPattern: string;
  displayName: string;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  children: NavTreeNode[];
}

export interface UserEffectiveAccess {
  roles: string[];
  groups: string[];
  permissions: Set<string>;
}

/**
 * Pure helper to compute effective roles & permissions from direct roles and group roles.
 */
export function computeEffectivePermissions(
  directRolePermissions: Iterable<string>,
  groupRolePermissions: Iterable<string>,
): Set<string> {
  const effective = new Set<string>();
  for (const code of directRolePermissions) {
    effective.add(code);
  }
  for (const code of groupRolePermissions) {
    effective.add(code);
  }
  return effective;
}

/**
 * Computes effective roles, groups, and permission union for a user
 * from both direct UserRole assignments and group-inherited UserGroup -> GroupRole assignments.
 */
export const getUserEffectiveAccess = cache(async (
  userId: string,
): Promise<UserEffectiveAccess> => {
  const [userRoles, userGroups] = await Promise.all([
    prisma.userRole.findMany({
      where: { userId },
      include: {
        role: {
          include: {
            rolePermissions: {
              include: { permission: { select: { code: true } } },
            },
          },
        },
      },
    }),
    prisma.userGroup.findMany({
      where: { userId },
      include: {
        group: {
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
        },
      },
    }),
  ]);

  const roleSet = new Set<string>();
  const directPermCodes: string[] = [];
  for (const ur of userRoles) {
    roleSet.add(ur.role.slug);
    for (const rp of ur.role.rolePermissions) {
      directPermCodes.push(rp.permission.code);
    }
  }

  const groups: string[] = [];
  const groupPermCodes: string[] = [];
  for (const ug of userGroups) {
    groups.push(ug.group.name);
    for (const gr of ug.group.groupRoles) {
      roleSet.add(gr.role.slug);
      for (const rp of gr.role.rolePermissions) {
        groupPermCodes.push(rp.permission.code);
      }
    }
  }

  return {
    roles: Array.from(roleSet),
    groups,
    permissions: computeEffectivePermissions(directPermCodes, groupPermCodes),
  };
});

export async function getUserPermissions(userId: string): Promise<Set<string>> {
  const access = await getUserEffectiveAccess(userId);
  return access.permissions;
}

export async function getUserGroups(userId: string): Promise<string[]> {
  const rows = await prisma.userGroup.findMany({
    where: { userId },
    include: { group: { select: { name: true } } },
    orderBy: { group: { name: "asc" } },
  });
  return rows.map((r) => r.group.name);
}

export const getPublicPages = cache(async (): Promise<EvaluatablePage[]> => {
  const pages = await prisma.page.findMany({
    where: { isActive: true, isPublic: true },
    orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
    include: {
      requiredPermission: { select: { code: true } },
      parents: { select: { parentId: true } },
      navPermissions: { include: { permission: { select: { code: true } } } },
    },
  });

  return pages.map((p) => ({
    id: p.id,
    pathPattern: p.pathPattern,
    displayName: p.displayName,
    description: p.description,
    sortOrder: p.sortOrder,
    isActive: p.isActive,
    isPublic: p.isPublic,
    showInNav: p.showInNav,
    icon: p.icon,
    requiredPermissionCode: p.requiredPermission?.code ?? null,
    parentIds: p.parents.map((pr) => pr.parentId),
    navPermissionCodes: p.navPermissions.map((np) => np.permission.code),
  }));
});

export function filterAccessiblePages(
  pages: readonly EvaluatablePage[],
  userPermissions: ReadonlySet<string>,
  navScopeKey?: string,
): EvaluatablePage[] {
  if (userPermissions.size === 0) {
    return [];
  }

  if (navScopeKey && !userPermissions.has(navScopeKey)) {
    return [];
  }

  return pages.filter((page) => {
    if (!page.isActive || page.isPublic) {
      return false;
    }

    const hasRequiredPermission = Boolean(page.requiredPermissionCode);
    const hasNavPermissions = page.navPermissionCodes.length > 0;

    if (!hasRequiredPermission && !hasNavPermissions) {
      return false;
    }

    if (navScopeKey) {
      if (hasNavPermissions && !page.navPermissionCodes.includes(navScopeKey)) {
        return false;
      }
    } else if (
      hasNavPermissions &&
      !page.navPermissionCodes.some((code) => userPermissions.has(code))
    ) {
      return false;
    }

    if (
      page.requiredPermissionCode &&
      !userPermissions.has(page.requiredPermissionCode)
    ) {
      return false;
    }

    return true;
  });
}

export const getUserAccessiblePages = cache(async (
  userId: string,
  navScopeKey?: string,
): Promise<EvaluatablePage[]> => {
  const permissions = await getUserPermissions(userId);
  if (permissions.size === 0) {
    return [];
  }

  if (navScopeKey && !permissions.has(navScopeKey)) {
    return [];
  }

  const rawPages = await prisma.page.findMany({
    where: { isActive: true, isPublic: false },
    orderBy: [{ sortOrder: "asc" }, { displayName: "asc" }],
    include: {
      requiredPermission: { select: { code: true } },
      parents: { select: { parentId: true } },
      navPermissions: { include: { permission: { select: { code: true } } } },
    },
  });

  const mapped: EvaluatablePage[] = rawPages.map((p) => ({
    id: p.id,
    pathPattern: p.pathPattern,
    displayName: p.displayName,
    description: p.description,
    sortOrder: p.sortOrder,
    isActive: p.isActive,
    isPublic: p.isPublic,
    showInNav: p.showInNav,
    icon: p.icon,
    requiredPermissionCode: p.requiredPermission?.code ?? null,
    parentIds: p.parents.map((pr) => pr.parentId),
    navPermissionCodes: p.navPermissions.map((np) => np.permission.code),
  }));

  return filterAccessiblePages(mapped, permissions, navScopeKey);
});

/**
 * Recursive nav tree builder with cycle protection (`visited` set)
 * and `isActive` bubbling from active descendants to ancestors.
 */
export function buildNavTree(
  pages: readonly EvaluatablePage[],
  currentPath: string,
): NavTreeNode[] {
  const pageById = new Map<number, EvaluatablePage>();
  const childrenByParentId = new Map<number, EvaluatablePage[]>();

  for (const page of pages) {
    pageById.set(page.id, page);
  }

  const rootPages: EvaluatablePage[] = [];
  for (const page of pages) {
    if (page.parentIds.length === 0) {
      rootPages.push(page);
    } else {
      for (const pid of page.parentIds) {
        if (pageById.has(pid)) {
          const list = childrenByParentId.get(pid) ?? [];
          list.push(page);
          childrenByParentId.set(pid, list);
        }
      }
    }
  }

  const sortPages = (list: EvaluatablePage[]) =>
    [...list].sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.displayName.localeCompare(b.displayName),
    );

  const isPathMatch = (pattern: string, path: string): boolean => {
    if (pattern === path) return true;
    if (pattern !== "/" && pattern !== "/admin" && path.startsWith(`${pattern}/`)) {
      return true;
    }
    return false;
  };

  const buildNode = (
    page: EvaluatablePage,
    visited: Set<number>,
  ): NavTreeNode | null => {
    if (visited.has(page.id)) {
      return null;
    }
    const nextVisited = new Set(visited);
    nextVisited.add(page.id);

    const rawChildren = sortPages(childrenByParentId.get(page.id) ?? []);
    const children: NavTreeNode[] = [];
    for (const child of rawChildren) {
      const node = buildNode(child, nextVisited);
      if (node) {
        children.push(node);
      }
    }

    const selfActive = isPathMatch(page.pathPattern, currentPath);
    const descendantActive = children.some((c) => c.isActive);

    return {
      id: page.id,
      pathPattern: page.pathPattern,
      displayName: page.displayName,
      icon: page.icon,
      sortOrder: page.sortOrder,
      isActive: selfActive || descendantActive,
      children,
    };
  };

  const roots: NavTreeNode[] = [];
  for (const root of sortPages(rootPages)) {
    const node = buildNode(root, new Set<number>());
    if (node) {
      roots.push(node);
    }
  }

  return roots;
}
