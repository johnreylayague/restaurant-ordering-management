"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { resolveSidebarNavIcon } from "@/components/shared/sidebar-nav-icons";
import { cn } from "@/lib/utils";

function StaffNavNodeList({
  items,
  pathname,
  depth = 0,
}: {
  items: NavTreeNode[];
  pathname: string;
  depth?: number;
}) {
  return (
    <>
      {items.map((item) => {
        const Icon = resolveSidebarNavIcon(item);
        const exact = item.pathPattern === "/staff";
        const isActive = exact
          ? pathname === item.pathPattern
          : pathname === item.pathPattern ||
            pathname.startsWith(`${item.pathPattern}/`);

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
              <StaffNavNodeList
                items={item.children}
                pathname={pathname}
                depth={depth + 1}
              />
            )}
          </div>
        );
      })}
    </>
  );
}

export function StaffSidebarNav({ items }: { items: NavTreeNode[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Staff navigation" className="flex-1 space-y-1 p-3">
      <StaffNavNodeList items={items} pathname={pathname} />
    </nav>
  );
}
