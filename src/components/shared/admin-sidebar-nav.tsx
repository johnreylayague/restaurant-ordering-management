"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import {
  LuFileCode2,
  LuFileText,
  LuShieldCheck,
  LuUserCheck,
} from "react-icons/lu";
import type { NavTreeNode } from "@/features/rbac/services/evaluator";
import { cn } from "@/lib/utils";

const ADMIN_ICONS: Record<string, IconType> = {
  "/admin/staff": LuUserCheck,
  "/admin/rbac": LuShieldCheck,
  "/admin/pages": LuFileText,
  LuUserCheck,
  LuShieldCheck,
  LuFileText,
};

function resolveIcon(node: NavTreeNode): IconType {
  if (node.icon && ADMIN_ICONS[node.icon]) return ADMIN_ICONS[node.icon];
  if (ADMIN_ICONS[node.pathPattern]) return ADMIN_ICONS[node.pathPattern];
  return LuFileCode2;
}

function NavNodeList({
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
        const isActive =
          pathname === item.pathPattern ||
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
              <NavNodeList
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

export function AdminSidebarNav({ items }: { items: NavTreeNode[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-3">
      <NavNodeList items={items} pathname={pathname} />
    </nav>
  );
}
