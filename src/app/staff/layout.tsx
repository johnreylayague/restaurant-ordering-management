import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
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
import { PortalSidebarShell } from "@/features/navigation/components/portal-sidebar-shell";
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

  const headerActions = (
    <>
      {posPage && (
        <Link
          href={posPage.pathPattern}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "md:hidden",
          })}
        >
          POS
        </Link>
      )}
      {kdsPage && (
        <Link
          href={kdsPage.pathPattern}
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "md:hidden",
          })}
        >
          KDS
        </Link>
      )}
    </>
  );

  return (
    <PortalSidebarShell
      navItems={staffNavItems}
      ariaLabel="Staff navigation"
      portalSubtitle="Staff Operations"
      homeHref={staffHomeHref}
      user={{ name: userAccess.name, email: userAccess.email }}
      signOutRedirectTo={ROUTES.AUTH.STAFF_SIGN_IN}
      headerActions={headerActions}
    >
      {children}
    </PortalSidebarShell>
  );
}
