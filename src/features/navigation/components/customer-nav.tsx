"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LuChevronDown } from "react-icons/lu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { cn } from "@/lib/utils";

interface CustomerNavProps {
  items: NavTreeNode[];
  showStaffPortal?: boolean;
}

const GAP_PX = 20;
const MORE_BUTTON_RESERVE_PX = 88;
const STAFF_PORTAL_RESERVE_PX = 96;

function isPathActive(pattern: string, pathname: string): boolean {
  if (pattern === pathname) return true;
  if (pattern !== "/" && pathname.startsWith(`${pattern}/`)) return true;
  return false;
}

function isNodeOrDescendantActive(node: NavTreeNode, pathname: string): boolean {
  if (isPathActive(node.pathPattern, pathname)) return true;
  return node.children.some((child) => isNodeOrDescendantActive(child, pathname));
}

function NavDropdownItems({
  nodes,
  pathname,
}: {
  nodes: NavTreeNode[];
  pathname: string;
}) {
  return (
    <>
      {nodes.map((node) => {
        const active = isPathActive(node.pathPattern, pathname);
        if (node.children.length === 0) {
          return (
            <DropdownMenuItem
              key={node.id}
              render={
                <Link
                  href={node.pathPattern}
                  className={cn(
                    "w-full cursor-pointer",
                    active && "font-semibold text-foreground",
                  )}
                />
              }
            >
              {node.displayName}
            </DropdownMenuItem>
          );
        }

        return (
          <DropdownMenuSub key={node.id}>
            <DropdownMenuSubTrigger className="cursor-pointer">
              <Link
                href={node.pathPattern}
                className={cn(
                  "flex-1 cursor-pointer",
                  active && "font-semibold text-foreground",
                )}
              >
                {node.displayName}
              </Link>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <NavDropdownItems nodes={node.children} pathname={pathname} />
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        );
      })}
    </>
  );
}

function NavParentDropdown({
  item,
  pathname,
}: {
  item: NavTreeNode;
  pathname: string;
}) {
  const [open, setOpen] = useState(false);
  const active = isNodeOrDescendantActive(item, pathname);

  return (
    <div
      className="inline-flex items-center gap-0.5"
      onMouseEnter={() => setOpen(true)}
    >
      <Link
        href={item.pathPattern}
        className={cn(
          "cursor-pointer transition-colors hover:text-foreground",
          active && "font-semibold text-foreground",
        )}
      >
        {item.displayName}
      </Link>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          openOnHover
          delay={100}
          closeDelay={150}
          render={
            <button
              type="button"
              aria-label={`Show ${item.displayName} submenu`}
              className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          }
        >
          <LuChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="min-w-44">
          <NavDropdownItems nodes={item.children} pathname={pathname} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function CustomerNav({
  items,
  showStaffPortal = false,
}: CustomerNavProps) {
  const pathname = usePathname();
  const containerRef = useRef<HTMLElement | null>(null);
  const measureItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(items.length);
  const [measured, setMeasured] = useState(false);

  const recomputeVisibleCount = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const availableWidth =
      container.clientWidth - (showStaffPortal ? STAFF_PORTAL_RESERVE_PX : 0);
    if (availableWidth <= 0) return;

    const widths = items.map((_, index) => {
      const el = measureItemRefs.current[index];
      return el ? Math.ceil(el.getBoundingClientRect().width) : 0;
    });

    const totalWidth =
      widths.reduce((sum, w) => sum + w, 0) +
      Math.max(0, items.length - 1) * GAP_PX;

    if (totalWidth <= availableWidth) {
      setVisibleCount(items.length);
      setMeasured(true);
      return;
    }

    let usedWidth = 0;
    let count = 0;
    const budget = availableWidth - MORE_BUTTON_RESERVE_PX;

    for (let i = 0; i < widths.length; i++) {
      const nextWidth = widths[i] + (i > 0 ? GAP_PX : 0);
      if (i === 0 || usedWidth + nextWidth <= budget) {
        usedWidth += nextWidth;
        count = i + 1;
      } else {
        break;
      }
    }

    setVisibleCount(Math.max(1, count));
    setMeasured(true);
  }, [items, showStaffPortal]);

  useLayoutEffect(() => {
    recomputeVisibleCount();
  }, [recomputeVisibleCount]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") {
      return;
    }

    const observer = new ResizeObserver(() => {
      recomputeVisibleCount();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [recomputeVisibleCount]);

  const visibleItems = items.slice(0, visibleCount);
  const overflowItems = items.slice(visibleCount);

  return (
    <nav
      ref={containerRef}
      aria-label="Customer navigation"
      className="relative hidden min-w-0 flex-1 items-center justify-center px-4 text-sm font-medium text-muted-foreground lg:flex"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 flex items-center gap-5 whitespace-nowrap"
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => {
              measureItemRefs.current[index] = el;
            }}
            className="inline-flex shrink-0 items-center gap-1"
          >
            <span>{item.displayName}</span>
            {item.children.length > 0 && <LuChevronDown className="h-3.5 w-3.5" />}
          </div>
        ))}
      </div>

      <div
        className={cn(
          "flex items-center gap-5 whitespace-nowrap transition-opacity",
          measured ? "opacity-100" : "opacity-0",
        )}
      >
        {visibleItems.map((item) => {
          const active = isNodeOrDescendantActive(item, pathname);
          if (item.children.length === 0) {
            return (
              <Link
                key={item.id}
                href={item.pathPattern}
                className={cn(
                  "cursor-pointer transition-colors hover:text-foreground",
                  active && "font-semibold text-foreground",
                )}
              >
                {item.displayName}
              </Link>
            );
          }

          return (
            <NavParentDropdown key={item.id} item={item} pathname={pathname} />
          );
        })}

        {overflowItems.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              openOnHover
              delay={100}
              closeDelay={150}
              render={
                <button
                  type="button"
                  aria-label="More navigation links"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              }
            >
              <span>More</span>
              <LuChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              <NavDropdownItems nodes={overflowItems} pathname={pathname} />
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {showStaffPortal && (
          <Link
            href="/staff"
            className="cursor-pointer transition-colors hover:text-foreground"
          >
            Staff Portal
          </Link>
        )}
      </div>
    </nav>
  );
}
