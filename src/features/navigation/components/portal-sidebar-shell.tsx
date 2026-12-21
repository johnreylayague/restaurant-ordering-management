"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LuChevronRight,
  LuChevronsUpDown,
  LuLogOut,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { toast } from "sonner";
import type { NavTreeNode } from "@/features/rbac/services/access-evaluation.service";
import { findActiveNavItemId } from "@/features/navigation/utils/nav-active.utils";
import { resolveSidebarNavIcon } from "@/features/navigation/utils/nav-icons.utils";
import { clearActivePortalCookieAction } from "@/features/authentication/actions/auth-portal.actions";
import { signOut } from "@/lib/auth-client";
import { ModeToggle } from "@/components/shared/mode-toggle";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

export type PortalSidebarShellProps = {
  navItems: NavTreeNode[];
  ariaLabel: string;
  portalSubtitle: string;
  homeHref: string;
  user: {
    name: string;
    email: string;
  };
  signOutRedirectTo: string;
  headerActions?: ReactNode;
  children: ReactNode;
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "KC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function hasActiveDescendant(
  node: NavTreeNode,
  activeItemId: number | null,
): boolean {
  if (activeItemId === null) return false;
  return node.children.some(
    (child) =>
      child.id === activeItemId || hasActiveDescendant(child, activeItemId),
  );
}

export function PortalSidebarShell({
  navItems,
  ariaLabel,
  portalSubtitle,
  homeHref,
  user,
  signOutRedirectTo,
  headerActions,
  children,
}: PortalSidebarShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const activeItemId = findActiveNavItemId(navItems, pathname);
  const initials = getInitials(user.name);

  async function handleSignOut() {
    await clearActivePortalCookieAction();
    await signOut();
    toast.success("Signed out.");
    router.push(signOutRedirectTo);
    router.refresh();
  }

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        {/* Brand header */}
        <SidebarHeader className="border-b border-sidebar-border">
          <Link
            href={homeHref}
            className="flex items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LuUtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold leading-none text-sidebar-foreground">
                Kusina Central
              </p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {portalSubtitle}
              </p>
            </div>
          </Link>
        </SidebarHeader>

        {/* Navigation */}
        <SidebarContent>
          <nav aria-label={ariaLabel}>
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => {
                    const Icon = resolveSidebarNavIcon(item);
                    const hasChildren = item.children.length > 0;
                    const isActive = item.id === activeItemId;

                    if (!hasChildren) {
                      return (
                        <SidebarMenuItem key={item.id}>
                          <SidebarMenuButton
                            tooltip={item.displayName}
                            isActive={isActive}
                            render={
                              <Link
                                href={item.pathPattern}
                                aria-current={isActive ? "page" : undefined}
                              />
                            }
                            className={
                              isActive
                                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                : ""
                            }
                          >
                            <Icon aria-hidden="true" />
                            <span>{item.displayName}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    }

                    const isParentActive =
                      isActive || hasActiveDescendant(item, activeItemId);

                    return (
                      <Collapsible
                        key={item.id}
                        defaultOpen={isParentActive}
                        className="group/collapsible"
                      >
                        <SidebarMenuItem>
                          <CollapsibleTrigger
                            render={
                              <SidebarMenuButton
                                tooltip={item.displayName}
                                className={
                                  isParentActive
                                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                                    : ""
                                }
                              />
                            }
                          >
                            <Icon aria-hidden="true" />
                            <span>{item.displayName}</span>
                            <LuChevronRight
                              className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90 group-data-[state=open]/collapsible:rotate-90"
                              aria-hidden="true"
                            />
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.children.map((sub) => {
                                const isSubActive = sub.id === activeItemId;
                                return (
                                  <SidebarMenuSubItem key={sub.id}>
                                    <SidebarMenuSubButton
                                      isActive={isSubActive}
                                      render={
                                        <Link
                                          href={sub.pathPattern}
                                          aria-current={
                                            isSubActive ? "page" : undefined
                                          }
                                        />
                                      }
                                      className={
                                        isSubActive
                                          ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                          : ""
                                      }
                                    >
                                      <span>{sub.displayName}</span>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                );
                              })}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </nav>
        </SidebarContent>

        {/* User footer */}
        <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuButton
                      size="lg"
                      tooltip={user.name}
                      className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                    />
                  }
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    {initials}
                  </div>
                  <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-xs font-semibold text-sidebar-foreground">
                      {user.name}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {user.email}
                    </span>
                  </div>
                  <LuChevronsUpDown
                    className="ml-auto h-4 w-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
                    aria-hidden="true"
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  side="right"
                  align="end"
                  sideOffset={8}
                  className="w-56"
                >
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="p-0 font-normal">
                      <div className="flex items-center gap-2.5 px-2 py-1.5 text-left">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          {initials}
                        </div>
                        <div className="grid min-w-0 flex-1 leading-tight">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {user.name}
                          </span>
                          <span className="truncate text-[11px] text-muted-foreground">
                            {user.email}
                          </span>
                        </div>
                      </div>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={handleSignOut}
                  >
                    <LuLogOut aria-hidden="true" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      {/* Main content */}
      <SidebarInset className="bg-muted/20">
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b bg-card px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger aria-label="Toggle sidebar" />
            <Link
              href={homeHref}
              className="text-sm font-semibold text-foreground md:hidden"
            >
              Kusina Central
            </Link>
          </div>
          <div className="flex items-center gap-2">
            {headerActions}
            <ModeToggle />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
