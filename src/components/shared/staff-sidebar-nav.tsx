"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import {
  LuBoxes,
  LuChartBar,
  LuChefHat,
  LuClipboardList,
  LuFileCode2,
  LuLayoutDashboard,
  LuMonitor,
  LuSettings,
  LuShoppingBag,
  LuTruck,
  LuUsers,
  LuUtensils,
} from "react-icons/lu";
import type { NavTreeNode } from "@/features/rbac/services/evaluator";
import { cn } from "@/lib/utils";

const STAFF_ICONS: Record<string, IconType> = {
  "/staff": LuLayoutDashboard,
  "/staff/orders": LuShoppingBag,
  "/staff/pos": LuMonitor,
  "/staff/kds": LuChefHat,
  "/staff/menu": LuUtensils,
  "/staff/inventory": LuBoxes,
  "/staff/tables": LuClipboardList,
  "/staff/delivery": LuTruck,
  "/staff/customers": LuUsers,
  "/staff/reports": LuChartBar,
  "/staff/settings": LuSettings,
  LuLayoutDashboard,
  LuShoppingBag,
  LuMonitor,
  LuChefHat,
  LuUtensils,
  LuBoxes,
  LuClipboardList,
  LuTruck,
  LuUsers,
  LuChartBar,
  LuSettings,
};

function resolveIcon(node: NavTreeNode): IconType {
  if (node.icon && STAFF_ICONS[node.icon]) return STAFF_ICONS[node.icon];
  if (STAFF_ICONS[node.pathPattern]) return STAFF_ICONS[node.pathPattern];
  return LuFileCode2;
}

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
        const Icon = resolveIcon(item);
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
