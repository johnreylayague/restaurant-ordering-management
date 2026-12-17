import "server-only";
import type { Prisma } from "@prisma/client";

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

export async function assertValidPageParents(
  tx: Prisma.TransactionClient,
  params: {
    pageId?: number;
    parentIds: readonly number[];
  },
): Promise<number[]> {
  const { pageId } = params;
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
    },
  });

  const parentsById = new Map<number, number[]>();
  for (const p of allPages) {
    parentsById.set(
      p.id,
      p.parents.map((pr) => pr.parentId),
    );
  }

  for (const parentId of uniqueParentIds) {
    if (!parentsById.has(parentId)) {
      throw new InvalidPageParentError("Selected parent page does not exist.");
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
