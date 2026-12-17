"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { resolveSidebarNavIcon } from "@/components/shared/sidebar-nav-icons";
import { cn } from "@/lib/utils";

function isMatchingPathname(pathPattern: string, pathname: string): boolean {
  return pathname === pathPattern || pathname.startsWith(`${pathPattern}/`);
}

function findActiveNavItemId(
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

function NavNodeList({
  items,
  activeItemId,
  depth = 0,
}: {
  items: NavTreeNode[];
  activeItemId: number | null;
  depth?: number;
}) {
  return (
    <>
      {items.map((item) => {
        const Icon = resolveSidebarNavIcon(item);
        const isActive = item.id === activeItemId;

        return (
          <div key={item.id} className="space-y-1">
            <Link
              href={item.pathPattern}
              aria-current={isActive ? "page" : undefined}
              style={depth > 0 ? { paddingLeft: `${depth * 12 + 12}px` } : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.displayName}</span>
            </Link>
            {item.children.length > 0 && (
              <NavNodeList
                items={item.children}
                activeItemId={activeItemId}
                depth={depth + 1}
              />
            )}
          </div>
        );
      })}
    </>
  );
}

export function AdminSidebarNav({ items }: { items: NavTreeNode[] }) {
  const pathname = usePathname();
  const activeItemId = findActiveNavItemId(items, pathname);

  return (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
      <NavNodeList items={items} activeItemId={activeItemId} />
    </nav>
  );
}
