"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LuChevronDown, LuLogOut, LuUser } from "react-icons/lu";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { clearActivePortalCookieAction } from "@/features/authentication/actions/auth-portal.actions";
import { ROUTES } from "@/lib/constants/routes";
import { cn } from "@/lib/utils";
import { resolveSidebarNavIcon } from "@/features/navigation/utils/nav-icons.utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { findActiveNavItemId } from "@/features/navigation/utils/nav-active.utils";

interface UserMenuProps {
  name: string;
  email: string;
  items?: NavTreeNode[];
}

function UserMenuNavItems({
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
          <div key={item.id}>
            <DropdownMenuItem
              render={
                <Link
                  href={item.pathPattern}
                  aria-current={isActive ? "page" : undefined}
                />
              }
              style={depth > 0 ? { paddingLeft: `${depth * 12 + 8}px` } : undefined}
              className={cn(
                isActive &&
                  "bg-primary/10 font-semibold text-primary focus:bg-primary/15 focus:text-primary",
              )}
            >
              <Icon className="mr-2 h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.displayName}</span>
            </DropdownMenuItem>
            {item.children.length > 0 && (
              <UserMenuNavItems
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

export function UserMenu({ name, email, items = [] }: UserMenuProps) {
  const pathname = usePathname();
  const router = useRouter();
  const activeItemId = findActiveNavItemId(items, pathname);

  async function handleSignOut() {
    await clearActivePortalCookieAction();
    await signOut();
    toast.success("Signed out.");
    router.push(ROUTES.AUTH.SIGN_IN);
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="outline" size="sm" className="gap-1.5" />
        }
      >
        <LuUser className="h-4 w-4" aria-hidden="true" />
        <span className="max-w-35 truncate">{name}</span>
        <LuChevronDown className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="px-2 py-1.5">
          <p className="truncate text-sm font-medium text-foreground">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </div>
        {items.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <div className="max-h-80 overflow-y-auto">
              <UserMenuNavItems items={items} activeItemId={activeItemId} />
            </div>
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LuLogOut className="mr-2 h-4 w-4" aria-hidden="true" />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
