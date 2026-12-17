"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuChevronDown, LuChevronRight, LuMenu } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  items: NavTreeNode[];
  accountItems?: NavTreeNode[];
  showStaffPortal?: boolean;
}

function MobileNavList({
  nodes,
  depth,
  pathname,
  expandedIds,
  onToggle,
  onNavigate,
}: {
  nodes: NavTreeNode[];
  depth: number;
  pathname: string;
  expandedIds: ReadonlySet<number>;
  onToggle: (id: number) => void;
  onNavigate: () => void;
}) {
  return (
    <ul className={cn("space-y-1", depth > 0 && "ml-3 border-l pl-3")}>
      {nodes.map((node) => {
        const hasChildren = node.children.length > 0;
        const isExpanded = expandedIds.has(node.id);
        const isActive =
          node.pathPattern === pathname ||
          (node.pathPattern !== "/" &&
            pathname.startsWith(`${node.pathPattern}/`));

        return (
          <li key={node.id}>
            <div className="flex items-center justify-between gap-1">
              <Link
                href={node.pathPattern}
                onClick={onNavigate}
                className={cn(
                  "flex-1 cursor-pointer rounded-md px-2.5 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-foreground",
                  isActive
                    ? "bg-accent/60 font-semibold text-foreground"
                    : "text-muted-foreground",
                )}
              >
                {node.displayName}
              </Link>
              {hasChildren && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-label={`Toggle ${node.displayName} submenu`}
                  onClick={() => onToggle(node.id)}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {isExpanded ? (
                    <LuChevronDown className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <LuChevronRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
            {hasChildren && isExpanded && (
              <div className="mt-1">
                <MobileNavList
                  nodes={node.children}
                  depth={depth + 1}
                  pathname={pathname}
                  expandedIds={expandedIds}
                  onToggle={onToggle}
                  onNavigate={onNavigate}
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function MobileNav({
  items,
  accountItems = [],
  showStaffPortal = false,
}: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());

  const toggleExpandedNavItem = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          render={
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Open navigation menu"
              className="cursor-pointer"
            />
          }
        >
          <LuMenu className="h-4 w-4" aria-hidden="true" />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Navigation</SheetTitle>
          </SheetHeader>
          <nav aria-label="Mobile customer navigation" className="mt-4 space-y-2">
            {items.length > 0 ? (
              <MobileNavList
                nodes={items}
                depth={0}
                pathname={pathname}
                expandedIds={expandedIds}
                onToggle={toggleExpandedNavItem}
                onNavigate={() => setOpen(false)}
              />
            ) : (
              <p className="px-2.5 py-2 text-sm text-muted-foreground">
                No navigation links available.
              </p>
            )}
            {accountItems.length > 0 && (
              <div className="border-t pt-2">
                <p className="px-2.5 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Account
                </p>
                <MobileNavList
                  nodes={accountItems}
                  depth={0}
                  pathname={pathname}
                  expandedIds={expandedIds}
                  onToggle={toggleExpandedNavItem}
                  onNavigate={() => setOpen(false)}
                />
              </div>
            )}
            {showStaffPortal && (
              <div className="border-t pt-2">
                <Link
                  href="/staff"
                  onClick={() => setOpen(false)}
                  className="block cursor-pointer rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  Staff Portal
                </Link>
              </div>
            )}
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}
