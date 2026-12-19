import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";

export function isMatchingPathname(
  pathPattern: string,
  pathname: string,
): boolean {
  if (pathPattern === "/") {
    return pathname === "/";
  }
  return pathname === pathPattern || pathname.startsWith(`${pathPattern}/`);
}

export function findActiveNavItemId(
  items: NavTreeNode[],
  pathname: string,
): number | null {
  let bestId: number | null = null;
  let bestLength = -1;

  function visitNavNodes(nodes: NavTreeNode[]) {
    for (const node of nodes) {
      if (
        isMatchingPathname(node.pathPattern, pathname) &&
        node.pathPattern.length > bestLength
      ) {
        bestId = node.id;
        bestLength = node.pathPattern.length;
      }
      if (node.children.length > 0) {
        visitNavNodes(node.children);
      }
    }
  }

  visitNavNodes(items);
  return bestId;
}
