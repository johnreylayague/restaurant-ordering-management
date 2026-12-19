"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { findActiveNavItemId } from "@/features/navigation/utils/nav-active.utils";
import { resolveSidebarNavIcon } from "@/features/navigation/utils/nav-icons.utils";
import { cn } from "@/lib/utils";

function PortalNavNodeList({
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
              style={
                depth > 0 ? { paddingLeft: `${depth * 12 + 12}px` } : undefined
              }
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
              <PortalNavNodeList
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

export function PortalSidebarNav({
  items,
  ariaLabel,
}: {
  items: NavTreeNode[];
  ariaLabel: string;
}) {
  const pathname = usePathname();
  const activeItemId = findActiveNavItemId(items, pathname);

  return (
    <nav aria-label={ariaLabel} className="flex-1 space-y-1 p-3">
      <PortalNavNodeList items={items} activeItemId={activeItemId} />
    </nav>
  );
}
