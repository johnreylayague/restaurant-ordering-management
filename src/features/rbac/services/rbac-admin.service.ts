import "server-only";
import crypto from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { formatReservedRouteError } from "@/features/cms/schemas/cms-page.schema";
import { isReservedPagePath } from "@/features/rbac/schemas/rbac.schema";
import {
  ensurePageHasNoChildren,
  validatePageParents,
} from "@/features/rbac/services/page-hierarchy.service";
import { prisma } from "@/lib/prisma";
import {
  buildPaginatedResult,
  parsePaginationParams,
  type PaginationMeta,
} from "@/lib/pagination";
import {
  CODEBASE_PERMISSIONS,
  CORE_SYSTEM_PERMISSIONS,
  RBAC_ERROR_CODES,
  SYSTEM_ROLE_SLUGS,
} from "@/features/rbac/constants/rbac.constants";
import {
  RbacPolicyError,
  ensurePageCanBeDeleted,
  ensurePageCanBeUpdated,
  ensurePermissionCanBeDeleted,
  ensurePermissionCanBeUpdated,
  ensureRbacManagersRemainInTransaction,
  ensureRoleCanBeDeleted,
  ensureRoleCanBeUpdated,
  hasActiveRbacManager,
  validateRolePermissionsUpdate,
  validateUserAccessUpdate,
} from "@/features/rbac/services/rbac-guard.service";
import {
  RBAC_TABS,
  type CreateGroupInput,
  type CreatePageInput,
  type CreatePermissionInput,
  type CreateRoleInput,
  type CreateUserInput,
  type RbacTabKey,
  type UpdateGroupInput,
  type UpdatePageInput,
  type UpdatePermissionInput,
  type UpdateRoleInput,
  type UpdateUserAccessInput,
  type UpdateUserStatusInput,
} from "@/features/rbac/schemas/rbac.schema";

export interface RbacDashboardQuery {
  tab?: string;
  q?: string;
  page?: string;
  pageSize?: string;
  groupId?: string;
  roleId?: string;
  isActive?: string;
  isPublic?: string;
  showInNav?: string;
  type?: string;
  module?: string;
  sort?: string;
}

export interface RbacDashboardData {
  activeTab: RbacTabKey;
  pagination: PaginationMeta;
  counts: {
    groups: number;
    roles: number;
    permissions: number;
    users: number;
    pages: number;
  };
  lookups: {
    groups: { id: number; name: string }[];
    roles: { id: number; name: string; slug: string }[];
    permissions: {
      id: number;
      code: string;
      name: string;
      description: string | null;
      isCoreSystem: boolean;
      roleNames: string[];
    }[];
    pages: {
      id: number;
      displayName: string;
      pathPattern: string;
      parentIds: number[];
      sortOrder: number;
    }[];
    modules: string[];
  };
  groups: {
    id: number;
    name: string;
    description: string | null;
    roleIds: number[];
    roleNames: string[];
    userCount: number;
  }[];
  roles: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    isSystem: boolean;
    permissionIds: number[];
    groupIds: number[];
    groupNames: string[];
    userCount: number;
    groupCount: number;
    accessiblePageCount: number;
  }[];
  permissions: {
    id: number;
    code: string;
    name: string;
    description: string | null;
    isCoreSystem: boolean;
    isCodebaseLocked: boolean;
    roleCount: number;
    roleNames: string[];
    pageCount: number;
  }[];
  users: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    isActive: boolean;
    roleIds: number[];
    roleNames: string[];
    groupIds: number[];
    groupNames: string[];
  }[];
  pages: {
    id: number;
    pathPattern: string;
    displayName: string;
    description: string | null;
    sortOrder: number;
    isActive: boolean;
    isPublic: boolean;
    showInNav: boolean;
    icon: string | null;
    requiredPermissionId: number | null;
    requiredPermissionCode: string | null;
    parentIds: number[];
    parentNames: string[];
    childCount: number;
    childNames: string[];
    roleIds: number[];
    roleNames: string[];
  }[];
}

function normalizeTab(raw?: string): RbacTabKey {
  if (raw && (RBAC_TABS as readonly string[]).includes(raw)) {
    return raw as RbacTabKey;
  }
  return "groups";
}

function paginateArray<T>(
  items: T[],
  rawParams: { page?: string; pageSize?: string },
): { items: T[]; pagination: PaginationMeta } {
  const parsed = parsePaginationParams(rawParams);
  const total = items.length;
  const totalPages = parsed.isAll
    ? 1
    : Math.max(1, Math.ceil(total / parsed.pageSize));
  const clampedPage = parsed.isAll
    ? 1
    : Math.min(Math.max(1, parsed.page), totalPages);
  const slice = parsed.isAll
    ? items
    : items.slice(
        (clampedPage - 1) * parsed.pageSize,
        clampedPage * parsed.pageSize,
      );
  const result = buildPaginatedResult(slice, total, {
    ...parsed,
    page: clampedPage,
  });
  return { items: result.items, pagination: result.meta };
}

export async function getRbacDashboardData(
  query: RbacDashboardQuery = {},
): Promise<RbacDashboardData> {
  const activeTab = normalizeTab(query.tab);
  const q = (query.q ?? "").trim().toLowerCase();
  const groupIdFilter = query.groupId ? Number(query.groupId) : null;
  const roleIdFilter = query.roleId ? Number(query.roleId) : null;
  const isActiveFilter =
    query.isActive === "true"
      ? true
      : query.isActive === "false"
        ? false
        : null;
  const isPublicFilter =
    query.isPublic === "true"
      ? true
      : query.isPublic === "false"
        ? false
        : null;
  const showInNavFilter =
    query.showInNav === "true"
      ? true
      : query.showInNav === "false"
        ? false
        : null;
  const typeFilter = query.type ?? "";
  const moduleFilter = query.module ?? "";
  const sort = (query.sort ?? "newest").trim();

  const pageOrderBy =
    sort === "sort_order"
      ? [{ sortOrder: "asc" as const }, { displayName: "asc" as const }]
      : [{ createdAt: "desc" as const }, { id: "desc" as const }];

  const [groupCount, roleCount, permissionCount, userCount, pageCount] =
    await Promise.all([
      prisma.group.count(),
      prisma.role.count(),
      prisma.permission.count(),
      prisma.user.count(),
      prisma.page.count(),
    ]);

  const counts = {
    groups: groupCount,
    roles: roleCount,
    permissions: permissionCount,
    users: userCount,
    pages: pageCount,
  };

  const pageParams = { page: query.page, pageSize: query.pageSize };
  const emptyLookups: RbacDashboardData["lookups"] = {
    groups: [],
    roles: [],
    permissions: [],
    pages: [],
    modules: [],
  };

  if (activeTab === "groups") {
    const [groups, roleLookups] = await Promise.all([
      prisma.group.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        include: {
          groupRoles: {
            include: { role: { select: { id: true, name: true } } },
          },
          _count: { select: { userGroups: true } },
        },
      }),
      prisma.role.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, name: true, slug: true },
      }),
    ]);

    const allGroups = groups.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      roleIds: g.groupRoles.map((gr) => gr.role.id),
      roleNames: g.groupRoles.map((gr) => gr.role.name),
      userCount: g._count.userGroups,
    }));

    const filteredGroups = q
      ? allGroups.filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            (g.description ?? "").toLowerCase().includes(q),
        )
      : allGroups;

    const pagedGroups = paginateArray(filteredGroups, pageParams);

    return {
      activeTab,
      pagination: pagedGroups.pagination,
      counts,
      lookups: {
        ...emptyLookups,
        roles: roleLookups,
      },
      groups: pagedGroups.items,
      roles: [],
      permissions: [],
      users: [],
      pages: [],
    };
  }

  if (activeTab === "roles") {
    const [roles, permissionRows, groupLookups, pageAccessRows] =
      await Promise.all([
        prisma.role.findMany({
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          include: {
            rolePermissions: { select: { permissionId: true } },
            groupRoles: {
              include: { group: { select: { id: true, name: true } } },
            },
            _count: { select: { userRoles: true, groupRoles: true } },
          },
        }),
        prisma.permission.findMany({
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          select: {
            id: true,
            code: true,
            name: true,
            description: true,
            rolePermissions: { include: { role: { select: { name: true } } } },
          },
        }),
        prisma.group.findMany({
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          select: { id: true, name: true },
        }),
        prisma.page.findMany({
          where: {
            isActive: true,
            isPublic: false,
            requiredPermissionId: { not: null },
          },
          select: { requiredPermissionId: true },
        }),
      ]);

    const allRoles = roles.map((r) => {
      const rolePermIds = r.rolePermissions.map((rp) => rp.permissionId);
      const rolePermSet = new Set(rolePermIds);
      const accessiblePageCount = pageAccessRows.filter(
        (p) =>
          p.requiredPermissionId !== null &&
          rolePermSet.has(p.requiredPermissionId),
      ).length;

      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        description: r.description,
        isSystem: r.isSystem || SYSTEM_ROLE_SLUGS.has(r.slug),
        permissionIds: rolePermIds,
        groupIds: r.groupRoles.map((gr) => gr.group.id),
        groupNames: r.groupRoles.map((gr) => gr.group.name),
        userCount: r._count.userRoles,
        groupCount: r._count.groupRoles,
        accessiblePageCount,
      };
    });

    const filteredRoles = allRoles.filter((r) => {
      if (
        q &&
        !r.name.toLowerCase().includes(q) &&
        !r.slug.toLowerCase().includes(q) &&
        !(r.description ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (typeFilter === "system" && !r.isSystem) return false;
      if (typeFilter === "custom" && r.isSystem) return false;
      return true;
    });

    const pagedRoles = paginateArray(filteredRoles, pageParams);

    return {
      activeTab,
      pagination: pagedRoles.pagination,
      counts,
      lookups: {
        ...emptyLookups,
        groups: groupLookups,
        permissions: permissionRows.map((p) => ({
          id: p.id,
          code: p.code,
          name: p.name || p.code,
          description: p.description,
          isCoreSystem: CORE_SYSTEM_PERMISSIONS.has(p.code),
          roleNames: p.rolePermissions.map((rp) => rp.role.name).sort(),
        })),
      },
      groups: [],
      roles: pagedRoles.items,
      permissions: [],
      users: [],
      pages: [],
    };
  }

  if (activeTab === "permissions") {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        rolePermissions: { include: { role: { select: { name: true } } } },
        _count: { select: { rolePermissions: true, pages: true } },
      },
    });

    const allPermissions = permissions.map((p) => ({
      id: p.id,
      code: p.code,
      name: p.name || p.code,
      description: p.description,
      isCoreSystem: CORE_SYSTEM_PERMISSIONS.has(p.code),
      isCodebaseLocked: CODEBASE_PERMISSIONS.has(p.code),
      roleCount: p._count.rolePermissions,
      roleNames: p.rolePermissions.map((rp) => rp.role.name).sort(),
      pageCount: p._count.pages,
    }));

    const modules = Array.from(
      new Set(allPermissions.map((p) => p.code.split(".")[0]).filter(Boolean)),
    ).sort();

    const filteredPermissions = allPermissions.filter((p) => {
      if (
        q &&
        !p.code.toLowerCase().includes(q) &&
        !p.name.toLowerCase().includes(q) &&
        !(p.description ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (moduleFilter && p.code.split(".")[0] !== moduleFilter) {
        return false;
      }
      return true;
    });

    const pagedPermissions = paginateArray(filteredPermissions, pageParams);

    return {
      activeTab,
      pagination: pagedPermissions.pagination,
      counts,
      lookups: {
        ...emptyLookups,
        modules,
      },
      groups: [],
      roles: [],
      permissions: pagedPermissions.items,
      users: [],
      pages: [],
    };
  }

  if (activeTab === "users") {
    const [users, roleLookups, groupLookups] = await Promise.all([
      prisma.user.findMany({
        orderBy: [{ createdAt: "desc" }, { name: "asc" }],
        include: {
          userProfile: { select: { phone: true } },
          customerProfile: { select: { phone: true } },
          userRoles: { include: { role: { select: { id: true, name: true } } } },
          userGroups: {
            include: { group: { select: { id: true, name: true } } },
          },
        },
      }),
      prisma.role.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, name: true, slug: true },
      }),
      prisma.group.findMany({
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, name: true },
      }),
    ]);

    const allUsers = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.userProfile?.phone ?? u.customerProfile?.phone ?? null,
      isActive: u.isActive,
      roleIds: u.userRoles.map((ur) => ur.role.id),
      roleNames: u.userRoles.map((ur) => ur.role.name),
      groupIds: u.userGroups.map((ug) => ug.group.id),
      groupNames: u.userGroups.map((ug) => ug.group.name),
    }));

    const filteredUsers = allUsers.filter((u) => {
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !(u.phone ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
      if (groupIdFilter && !u.groupIds.includes(groupIdFilter)) {
        return false;
      }
      if (roleIdFilter && !u.roleIds.includes(roleIdFilter)) {
        return false;
      }
      if (isActiveFilter !== null && u.isActive !== isActiveFilter) {
        return false;
      }
      return true;
    });

    const pagedUsers = paginateArray(filteredUsers, pageParams);

    return {
      activeTab,
      pagination: pagedUsers.pagination,
      counts,
      lookups: {
        ...emptyLookups,
        groups: groupLookups,
        roles: roleLookups,
      },
      groups: [],
      roles: [],
      permissions: [],
      users: pagedUsers.items,
      pages: [],
    };
  }

  // activeTab === "pages"
  const [pages, roleRows, permissionRows] = await Promise.all([
    prisma.page.findMany({
      orderBy: pageOrderBy,
      include: {
        requiredPermission: { select: { code: true } },
        parents: {
          include: { parent: { select: { id: true, displayName: true } } },
        },
        children: {
          include: { child: { select: { displayName: true } } },
        },
        _count: { select: { children: true } },
      },
    }),
    prisma.role.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        name: true,
        slug: true,
        rolePermissions: { select: { permissionId: true } },
      },
    }),
    prisma.permission.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        code: true,
        name: true,
        description: true,
        rolePermissions: { include: { role: { select: { name: true } } } },
      },
    }),
  ]);

  const rolePermLookup = roleRows.map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.slug,
    permissionIds: r.rolePermissions.map((rp) => rp.permissionId),
  }));

  const allPages = pages.map((p) => {
    const matchingRoles = p.requiredPermissionId
      ? rolePermLookup.filter((r) =>
          r.permissionIds.includes(p.requiredPermissionId!),
        )
      : [];
    return {
      id: p.id,
      pathPattern: p.pathPattern,
      displayName: p.displayName,
      description: p.description,
      sortOrder: p.sortOrder,
      isActive: p.isActive,
      isPublic: p.isPublic,
      showInNav: p.showInNav,
      icon: p.icon,
      requiredPermissionId: p.requiredPermissionId,
      requiredPermissionCode: p.requiredPermission?.code ?? null,
      parentIds: p.parents.map((pr) => pr.parent.id),
      parentNames: p.parents.map((pr) => pr.parent.displayName),
      childCount: p._count.children,
      childNames: (p.children ?? [])
        .map((ch) => ch.child?.displayName)
        .filter((name): name is string => Boolean(name)),
      roleIds: matchingRoles.map((r) => r.id),
      roleNames: matchingRoles.map((r) => r.name),
    };
  });

  const filteredPages = allPages.filter((p) => {
    if (
      q &&
      !p.displayName.toLowerCase().includes(q) &&
      !p.pathPattern.toLowerCase().includes(q) &&
      !(p.description ?? "").toLowerCase().includes(q)
    ) {
      return false;
    }
    if (isActiveFilter !== null && p.isActive !== isActiveFilter) {
      return false;
    }
    if (isPublicFilter !== null && p.isPublic !== isPublicFilter) {
      return false;
    }
    if (showInNavFilter !== null && p.showInNav !== showInNavFilter) {
      return false;
    }
    if (roleIdFilter && !p.roleIds.includes(roleIdFilter)) {
      return false;
    }
    return true;
  });

  const pagedPages = paginateArray(filteredPages, pageParams);

  return {
    activeTab,
    pagination: pagedPages.pagination,
    counts,
    lookups: {
      ...emptyLookups,
      roles: roleRows.map((r) => ({ id: r.id, name: r.name, slug: r.slug })),
      permissions: permissionRows.map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name || p.code,
        description: p.description,
        isCoreSystem: CORE_SYSTEM_PERMISSIONS.has(p.code),
        roleNames: p.rolePermissions.map((rp) => rp.role.name).sort(),
      })),
      pages: allPages.map((p) => ({
        id: p.id,
        displayName: p.displayName,
        pathPattern: p.pathPattern,
        parentIds: p.parentIds,
        sortOrder: p.sortOrder,
      })),
    },
    groups: [],
    roles: [],
    permissions: [],
    users: [],
    pages: pagedPages.items,
  };
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

export async function createGroup(actorId: string, input: CreateGroupInput) {
  return prisma.$transaction(async (tx) => {
    const group = await tx.group.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        groupRoles: {
          create: input.roleIds.map((roleId) => ({ roleId })),
        },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.group.create",
        entityType: "Group",
        entityId: String(group.id),
        metadata: { name: group.name, roleIds: input.roleIds },
      },
    });
    return group;
  });
}

export async function updateGroup(actorId: string, input: UpdateGroupInput) {
  return prisma.$transaction(async (tx) => {
    const group = await tx.group.update({
      where: { id: input.id },
      data: {
        name: input.name,
        description: input.description ?? null,
        groupRoles: {
          deleteMany: {},
          create: input.roleIds.map((roleId) => ({ roleId })),
        },
      },
    });
    await ensureRbacManagersRemainInTransaction(tx, actorId);
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.group.update",
        entityType: "Group",
        entityId: String(group.id),
        metadata: { name: group.name, roleIds: input.roleIds },
      },
    });
    return group;
  });
}

export async function deleteGroup(actorId: string, id: number) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.group.findUniqueOrThrow({ where: { id } });
    await tx.group.delete({ where: { id } });
    await ensureRbacManagersRemainInTransaction(tx, actorId);
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.group.delete",
        entityType: "Group",
        entityId: String(id),
        metadata: { name: existing.name },
      },
    });
  });
}

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------

export async function createRole(actorId: string, input: CreateRoleInput) {
  return prisma.$transaction(async (tx) => {
    const role = await tx.role.create({
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        isSystem: false,
        rolePermissions: {
          create: input.permissionIds.map((permissionId) => ({ permissionId })),
        },
        groupRoles: {
          create: input.groupIds.map((groupId) => ({ groupId })),
        },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.role.create",
        entityType: "Role",
        entityId: String(role.id),
        metadata: {
          slug: role.slug,
          permissionIds: input.permissionIds,
          groupIds: input.groupIds,
        },
      },
    });
    return role;
  });
}

export async function updateRole(actorId: string, input: UpdateRoleInput) {
  const existing = await prisma.role.findUniqueOrThrow({
    where: { id: input.id },
  });
  ensureRoleCanBeUpdated(existing.slug, input.slug);
  await validateRolePermissionsUpdate(existing, input.permissionIds);

  return prisma.$transaction(async (tx) => {
    const role = await tx.role.update({
      where: { id: input.id },
      data: {
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        rolePermissions: {
          deleteMany: {},
          create: input.permissionIds.map((permissionId) => ({ permissionId })),
        },
        groupRoles: {
          deleteMany: {},
          create: input.groupIds.map((groupId) => ({ groupId })),
        },
      },
    });
    await ensureRbacManagersRemainInTransaction(tx, actorId);
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.role.update",
        entityType: "Role",
        entityId: String(role.id),
        metadata: {
          slug: role.slug,
          permissionIds: input.permissionIds,
          groupIds: input.groupIds,
        },
      },
    });
    return role;
  });
}

export async function deleteRole(actorId: string, id: number) {
  const existing = await prisma.role.findUniqueOrThrow({ where: { id } });
  ensureRoleCanBeDeleted(existing.slug);

  return prisma.$transaction(async (tx) => {
    await tx.role.delete({ where: { id } });
    await ensureRbacManagersRemainInTransaction(tx, actorId);
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.role.delete",
        entityType: "Role",
        entityId: String(id),
        metadata: { slug: existing.slug },
      },
    });
  });
}

// ---------------------------------------------------------------------------
// Permissions
// ---------------------------------------------------------------------------

export async function createPermission(
  actorId: string,
  input: CreatePermissionInput,
) {
  return prisma.$transaction(async (tx) => {
    const perm = await tx.permission.create({
      data: {
        code: input.code,
        name: input.name,
        description: input.description ?? null,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.permission.create",
        entityType: "Permission",
        entityId: String(perm.id),
        metadata: { code: perm.code },
      },
    });
    return perm;
  });
}

export async function updatePermission(
  actorId: string,
  input: UpdatePermissionInput,
) {
  const existing = await prisma.permission.findUniqueOrThrow({
    where: { id: input.id },
  });
  ensurePermissionCanBeUpdated(existing.code, input.code);

  return prisma.$transaction(async (tx) => {
    const perm = await tx.permission.update({
      where: { id: input.id },
      data: {
        code: input.code,
        name: input.name,
        description: input.description ?? null,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.permission.update",
        entityType: "Permission",
        entityId: String(perm.id),
        metadata: { code: perm.code },
      },
    });
    return perm;
  });
}

export async function deletePermission(actorId: string, id: number) {
  const existing = await prisma.permission.findUniqueOrThrow({
    where: { id },
    include: { _count: { select: { pages: true } } },
  });
  ensurePermissionCanBeDeleted(existing.code);
  if (existing._count.pages > 0) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.PERMISSION_IN_USE,
      `Permission "${existing.code}" is required by ${existing._count.pages} page(s) and cannot be deleted.`,
    );
  }

  return prisma.$transaction(async (tx) => {
    await tx.permission.delete({ where: { id } });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.permission.delete",
        entityType: "Permission",
        entityId: String(id),
        metadata: { code: existing.code },
      },
    });
  });
}

// ---------------------------------------------------------------------------
// User Access
// ---------------------------------------------------------------------------

export async function createUser(
  actorId: string,
  input: CreateUserInput,
): Promise<{ userId: string; generatedPassword?: string }> {
  const normalizedEmail = input.email.toLowerCase();
  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true },
  });
  if (existing) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.DUPLICATE_EMAIL,
      `A user with email "${normalizedEmail}" already exists.`,
    );
  }

  const customPassword = (input.password ?? "").trim();
  const rawPassword =
    customPassword.length > 0
      ? customPassword
      : crypto.randomBytes(12).toString("base64url");
  const hashedPassword = await hashPassword(rawPassword);

  const normalizedPhone = input.phone?.trim() || null;

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.user.create({
      data: {
        name: input.name,
        email: normalizedEmail,
        emailVerified: true,
        isActive: input.isActive,
        ...(normalizedPhone
          ? { userProfile: { create: { phone: normalizedPhone } } }
          : {}),
        userRoles: {
          create: input.roleIds.map((roleId) => ({ roleId })),
        },
        userGroups: {
          create: input.groupIds.map((groupId) => ({ groupId })),
        },
      },
    });

    await tx.account.create({
      data: {
        userId: created.id,
        accountId: created.id,
        providerId: "credential",
        password: hashedPassword,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.user.create",
        entityType: "User",
        entityId: created.id,
        metadata: {
          email: normalizedEmail,
          isActive: input.isActive,
          roleIds: input.roleIds,
          groupIds: input.groupIds,
        },
      },
    });

    return created;
  });

  return {
    userId: user.id,
    ...(customPassword.length === 0 ? { generatedPassword: rawPassword } : {}),
  };
}

export async function updateUserStatus(
  actorId: string,
  input: UpdateUserStatusInput,
) {
  if (!input.isActive) {
    if (actorId === input.userId) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
        "You cannot deactivate your own account.",
      );
    }
    const stillHasManager = await hasActiveRbacManager(input.userId);
    if (!stillHasManager) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
        "Cannot deactivate the last active RBAC manager.",
      );
    }
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: input.userId },
      data: { isActive: input.isActive },
    });
    if (!input.isActive) {
      await tx.session.deleteMany({
        where: { userId: input.userId },
      });
    }
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.user_status.update",
        entityType: "User",
        entityId: input.userId,
        metadata: { isActive: input.isActive },
      },
    });
  });
}

export async function updateUserAccess(
  actorId: string,
  input: UpdateUserAccessInput,
) {
  await validateUserAccessUpdate(
    actorId,
    input.userId,
    input.roleIds,
    input.groupIds,
  );

  const normalizedEmail = input.email?.toLowerCase();
  if (normalizedEmail) {
    const duplicate = await prisma.user.findFirst({
      where: {
        email: normalizedEmail,
        NOT: { id: input.userId },
      },
      select: { id: true },
    });
    if (duplicate) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.DUPLICATE_EMAIL,
        `A user with email "${normalizedEmail}" already exists.`,
      );
    }
  }

  if (input.isActive === false) {
    if (actorId === input.userId) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
        "You cannot deactivate your own account.",
      );
    }
    const stillHasManager = await hasActiveRbacManager(input.userId);
    if (!stillHasManager) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.LAST_RBAC_MANAGER_PREVENTED,
        "Cannot deactivate the last active RBAC manager.",
      );
    }
  }

  const newPassword = (input.password ?? "").trim();
  const hashedPassword =
    newPassword.length > 0 ? await hashPassword(newPassword) : null;

  return prisma.$transaction(async (tx) => {
    const userUpdateData: {
      name?: string;
      email?: string;
      isActive?: boolean;
    } = {};
    if (input.name !== undefined) userUpdateData.name = input.name;
    if (normalizedEmail !== undefined) userUpdateData.email = normalizedEmail;
    if (input.isActive !== undefined) userUpdateData.isActive = input.isActive;

    if (Object.keys(userUpdateData).length > 0) {
      await tx.user.update({
        where: { id: input.userId },
        data: userUpdateData,
      });
    }

    if (input.phone !== undefined) {
      const normalizedPhone = input.phone.trim() || null;
      await tx.userProfile.upsert({
        where: { userId: input.userId },
        update: { phone: normalizedPhone },
        create: { userId: input.userId, phone: normalizedPhone },
      });
      await tx.customerProfile.updateMany({
        where: { userId: input.userId },
        data: { phone: normalizedPhone },
      });
    }

    if (hashedPassword) {
      const existingCredential = await tx.account.findFirst({
        where: { userId: input.userId, providerId: "credential" },
        select: { id: true },
      });
      if (existingCredential) {
        await tx.account.update({
          where: { id: existingCredential.id },
          data: { password: hashedPassword },
        });
      } else {
        await tx.account.create({
          data: {
            userId: input.userId,
            accountId: input.userId,
            providerId: "credential",
            password: hashedPassword,
          },
        });
      }
    }

    if (input.isActive === false || hashedPassword) {
      await tx.session.deleteMany({
        where: { userId: input.userId },
      });
    }

    await tx.userRole.deleteMany({ where: { userId: input.userId } });
    if (input.roleIds.length > 0) {
      await tx.userRole.createMany({
        data: input.roleIds.map((roleId) => ({
          userId: input.userId,
          roleId,
        })),
      });
    }

    await tx.userGroup.deleteMany({ where: { userId: input.userId } });
    if (input.groupIds.length > 0) {
      await tx.userGroup.createMany({
        data: input.groupIds.map((groupId) => ({
          userId: input.userId,
          groupId,
        })),
      });
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.user_access.update",
        entityType: "User",
        entityId: input.userId,
        metadata: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(normalizedEmail !== undefined ? { email: normalizedEmail } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
          ...(hashedPassword ? { passwordReset: true } : {}),
          roleIds: input.roleIds,
          groupIds: input.groupIds,
        },
      },
    });
  });
}

// ---------------------------------------------------------------------------
// Pages
// ---------------------------------------------------------------------------

export async function createPage(actorId: string, input: CreatePageInput) {
  return prisma.$transaction(async (tx) => {
    const validParentIds = await validatePageParents(tx, {
      parentIds: input.parentIds,
    });

    const effectiveShowInNav = input.pathPattern.includes("[")
      ? false
      : input.showInNav;

    const page = await tx.page.create({
      data: {
        pathPattern: input.pathPattern,
        displayName: input.displayName,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
        isPublic: input.isPublic,
        showInNav: effectiveShowInNav,
        icon: input.icon ?? null,
        requiredPermissionId: input.requiredPermissionId ?? null,
        ...(validParentIds.length > 0
          ? {
              parents: {
                create: validParentIds.map((parentId) => ({ parentId })),
              },
            }
          : {}),
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.page.create",
        entityType: "Page",
        entityId: String(page.id),
        metadata: {
          pathPattern: page.pathPattern,
          parentIds: validParentIds,
          showInNav: effectiveShowInNav,
        },
      },
    });
    return page;
  });
}

export async function updatePage(actorId: string, input: UpdatePageInput) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.page.findUnique({
      where: { id: input.id },
      select: { pathPattern: true },
    });
    if (existing) {
      ensurePageCanBeUpdated(existing.pathPattern, {
        pathPattern: input.pathPattern,
        isActive: input.isActive,
      });
    }
    if (
      existing &&
      existing.pathPattern !== input.pathPattern &&
      isReservedPagePath(input.pathPattern)
    ) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.RESERVED_ROUTE,
        formatReservedRouteError(input.pathPattern),
      );
    }

    const validParentIds = await validatePageParents(tx, {
      pageId: input.id,
      parentIds: input.parentIds,
    });

    const effectiveShowInNav = input.pathPattern.includes("[")
      ? false
      : input.showInNav;

    const page = await tx.page.update({
      where: { id: input.id },
      data: {
        pathPattern: input.pathPattern,
        displayName: input.displayName,
        description: input.description ?? null,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
        isPublic: input.isPublic,
        showInNav: effectiveShowInNav,
        icon: input.icon ?? null,
        requiredPermissionId: input.requiredPermissionId ?? null,
        parents: {
          deleteMany: {},
          ...(validParentIds.length > 0
            ? { create: validParentIds.map((parentId) => ({ parentId })) }
            : {}),
        },
      },
    });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.page.update",
        entityType: "Page",
        entityId: String(page.id),
        metadata: {
          pathPattern: page.pathPattern,
          parentIds: validParentIds,
          showInNav: effectiveShowInNav,
        },
      },
    });
    return page;
  });
}

export async function deleteUser(actorId: string, userId: string) {
  if (actorId === userId) {
    throw new RbacPolicyError(
      RBAC_ERROR_CODES.SELF_LOCKOUT_PREVENTED,
      "You cannot delete your own account.",
    );
  }

  return prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });
    if (!existing) {
      throw new Error("User not found.");
    }

    const orderCount = await tx.order.count({
      where: {
        OR: [
          { createdByUserId: userId },
          { customerProfile: { userId } },
        ],
      },
    });
    if (orderCount > 0) {
      throw new RbacPolicyError(
        RBAC_ERROR_CODES.PERMISSION_IN_USE,
        "Cannot delete a user who has orders. Deactivate the account instead.",
      );
    }

    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.user.delete",
        entityType: "User",
        entityId: existing.id,
        metadata: { email: existing.email, name: existing.name },
      },
    });

    await tx.user.delete({ where: { id: userId } });
    await ensureRbacManagersRemainInTransaction(tx, actorId);
  });
}

export async function deletePage(actorId: string, id: number) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.page.findUniqueOrThrow({ where: { id } });
    ensurePageCanBeDeleted(existing.pathPattern);
    await ensurePageHasNoChildren(tx, id);
    await tx.page.delete({ where: { id } });
    await tx.auditLog.create({
      data: {
        actorId,
        action: "rbac.page.delete",
        entityType: "Page",
        entityId: String(id),
        metadata: { pathPattern: existing.pathPattern },
      },
    });
  });
}
