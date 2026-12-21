import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LuUtensilsCrossed } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import {
  requireAuthenticatedUserAccess,
  resolveFirstAccessiblePortalPath,
} from "@/features/authentication/services/access-control.service";
import {
  buildNavTree,
  getUserAccessiblePages,
} from "@/features/rbac/services/access-evaluation.service";
import { SignOutButton } from "@/features/authentication/components/sign-out-button";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { PortalSidebarNav } from "@/features/navigation/components/portal-sidebar-nav";
import { ROUTES } from "@/lib/constants/routes";

export default async function StaffLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await requireAuthenticatedUserAccess(ROUTES.AUTH.STAFF_SIGN_IN);
  if (!hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
    redirect("/forbidden");
  }

  const [accessiblePages, staffHomeHref] = await Promise.all([
    getUserAccessiblePages(userAccess.userId),
    resolveFirstAccessiblePortalPath(userAccess.userId, "/staff"),
  ]);
  const posPage = accessiblePages.find(
    (p) =>
      p.showInNav &&
      p.requiredPermissionCode === PERMISSIONS.POS_VIEW &&
      !p.pathPattern.includes("["),
  );
  const kdsPage = accessiblePages.find(
    (p) =>
      p.showInNav &&
      p.requiredPermissionCode === PERMISSIONS.KDS_VIEW &&
      !p.pathPattern.includes("["),
  );
  const staffNavItems = buildNavTree(
    accessiblePages.filter((p) => p.showInNav && !p.pathPattern.includes("[")),
    "",
  );
  if (staffNavItems.length === 0 || staffHomeHref === "/no-pages") {
    redirect("/no-pages");
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="flex h-16 items-center justify-between border-b px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LuUtensilsCrossed className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-foreground">Kusina Central</p>
              <p className="text-xs text-muted-foreground">Staff Operations</p>
            </div>
          </div>
          <ModeToggle />
        </div>

        <PortalSidebarNav items={staffNavItems} ariaLabel="Staff navigation" />

        <div className="space-y-2 border-t p-3">
          <div className="px-2 py-1">
            <p className="truncate text-xs font-medium text-foreground">
              {userAccess.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {userAccess.email}
            </p>
          </div>
          <SignOutButton redirectTo={ROUTES.AUTH.STAFF_SIGN_IN} />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-6 md:hidden">
          <Link href={staffHomeHref} className="text-sm font-bold text-foreground">
            Kusina Central Staff
          </Link>
          <div className="flex items-center gap-2">
            <ModeToggle />
            {posPage && (
              <Link
                href={posPage.pathPattern}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                POS
              </Link>
            )}
            {kdsPage && (
              <Link
                href={kdsPage.pathPattern}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                KDS
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
