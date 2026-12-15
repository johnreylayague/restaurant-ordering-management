import "server-only";
import type { Prisma } from "@prisma/client";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";

export type PortalNavScope = "admin" | "staff" | "customer";

export class InvalidPageParentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidPageParentError";
  }
}

export class PageHasChildrenError extends Error {
  constructor() {
    super("Move or delete its child pages first.");
    this.name = "PageHasChildrenError";
  }
}

export function resolvePortalScope(
  navPermissionCodes: readonly string[],
): PortalNavScope {
  if (navPermissionCodes.includes(PERMISSIONS.ADMIN_ACCESS)) {
    return "admin";
  }
  if (navPermissionCodes.includes(PERMISSIONS.STAFF_ACCESS)) {
    return "staff";
  }
  return "customer";
}

export async function assertValidPageParents(
  tx: Prisma.TransactionClient,
  params: {
    pageId?: number;
    parentIds: readonly number[];
    targetScope: PortalNavScope;
  },
): Promise<number[]> {
  const { pageId, targetScope } = params;
  const uniqueParentIds = Array.from(new Set(params.parentIds));
  if (uniqueParentIds.length === 0) {
    return [];
  }

  if (pageId !== undefined && uniqueParentIds.includes(pageId)) {
    throw new InvalidPageParentError("A page cannot be its own parent.");
  }

  const allPages = await tx.page.findMany({
    select: {
      id: true,
      parents: { select: { parentId: true } },
      navPermissions: {
        include: { permission: { select: { code: true } } },
      },
    },
  });

  const parentsById = new Map<number, number[]>();
  const scopeById = new Map<number, PortalNavScope>();
  for (const p of allPages) {
    parentsById.set(
      p.id,
      p.parents.map((pr) => pr.parentId),
    );
    scopeById.set(
      p.id,
      resolvePortalScope(p.navPermissions.map((np) => np.permission.code)),
    );
  }

  for (const parentId of uniqueParentIds) {
    if (!parentsById.has(parentId)) {
      throw new InvalidPageParentError("Selected parent page does not exist.");
    }

    const parentScope = scopeById.get(parentId);
    if (parentScope !== targetScope) {
      throw new InvalidPageParentError(
        "Parent page must belong to the same portal scope.",
      );
    }
  }

  if (pageId !== undefined) {
    const visited = new Set<number>();
    const stack = [...uniqueParentIds];
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current === pageId) {
        throw new InvalidPageParentError(
          "Cannot set a descendant page as parent.",
        );
      }
      if (visited.has(current)) {
        continue;
      }
      visited.add(current);
      const ancestors = parentsById.get(current);
      if (ancestors) {
        for (const ancestorId of ancestors) {
          stack.push(ancestorId);
        }
      }
    }
  }

  return uniqueParentIds;
}

export async function assertPageHasNoChildren(
  tx: Prisma.TransactionClient,
  pageId: number,
): Promise<void> {
  const childCount = await tx.pageParent.count({
    where: { parentId: pageId },
  });
  if (childCount > 0) {
    throw new PageHasChildrenError();
  }
}
