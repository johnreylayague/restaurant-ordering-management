export interface PageHierarchyItem {
  id: number;
  displayName: string;
  pathPattern: string;
  parentIds: number[];
  sortOrder: number;
}

export interface PageParentOption {
  id: number;
  displayName: string;
  pathPattern: string;
  depth: number;
}

export function getDescendantIds(
  rootId: number,
  pages: readonly { id: number; parentIds: readonly number[] }[],
): Set<number> {
  const childrenByParent = new Map<number, number[]>();
  for (const page of pages) {
    for (const parentId of page.parentIds) {
      const list = childrenByParent.get(parentId) ?? [];
      list.push(page.id);
      childrenByParent.set(parentId, list);
    }
  }

  const descendants = new Set<number>();
  const stack = [...(childrenByParent.get(rootId) ?? [])];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (descendants.has(current)) {
      continue;
    }
    descendants.add(current);
    const children = childrenByParent.get(current);
    if (children) {
      for (const childId of children) {
        stack.push(childId);
      }
    }
  }

  return descendants;
}

export function buildIndentedParentOptions(
  pages: readonly PageHierarchyItem[],
  excludePageId?: number | null,
): PageParentOption[] {
  const excluded = new Set<number>();
  if (excludePageId != null) {
    excluded.add(excludePageId);
    for (const descId of getDescendantIds(excludePageId, pages)) {
      excluded.add(descId);
    }
  }

  const available = pages.filter((p) => !excluded.has(p.id));
  const availableIds = new Set(available.map((p) => p.id));
  const childrenByParent = new Map<number | null, PageHierarchyItem[]>();

  for (const page of available) {
    const validParents = page.parentIds.filter((pid) => availableIds.has(pid));
    if (validParents.length === 0) {
      const list = childrenByParent.get(null) ?? [];
      list.push(page);
      childrenByParent.set(null, list);
    } else {
      for (const pid of validParents) {
        const list = childrenByParent.get(pid) ?? [];
        list.push(page);
        childrenByParent.set(pid, list);
      }
    }
  }

  const sortItems = (items: PageHierarchyItem[]) =>
    [...items].sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.displayName.localeCompare(b.displayName),
    );

  const options: PageParentOption[] = [];
  const visited = new Set<number>();

  const visitPageNode = (parentId: number | null, depth: number) => {
    const children = sortItems(childrenByParent.get(parentId) ?? []);
    for (const child of children) {
      if (visited.has(child.id)) {
        continue;
      }
      visited.add(child.id);
      options.push({
        id: child.id,
        displayName: child.displayName,
        pathPattern: child.pathPattern,
        depth,
      });
      visitPageNode(child.id, depth + 1);
    }
  };

  visitPageNode(null, 0);
  return options;
}

export function getMaxParentDepth(
  parentIds: readonly number[],
  options: readonly PageParentOption[],
): number {
  let maxDepth = 0;
  for (const parentId of parentIds) {
    const found = options.find((o) => o.id === parentId);
    if (found && found.depth + 1 > maxDepth) {
      maxDepth = found.depth + 1;
    }
  }
  return maxDepth;
}
