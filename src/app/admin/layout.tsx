import type { ReactNode } from "react";
import { redirect } from "next/navigation";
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

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await requireAuthenticatedUserAccess(ROUTES.AUTH.ADMIN_SIGN_IN);
  if (!hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    redirect("/forbidden");
  }

  const [accessiblePages, adminHomeHref] = await Promise.all([
    getUserAccessiblePages(userAccess.userId),
    resolveFirstAccessiblePortalPath(userAccess.userId, "/admin"),
  ]);
  const adminNavItems = buildNavTree(
    accessiblePages.filter((p) => p.showInNav && !p.pathPattern.includes("[")),
    "",
  );
  if (adminNavItems.length === 0 || adminHomeHref === "/no-pages") {
    redirect("/no-pages");
  }

  return (
    <PortalSidebarShell
      navItems={adminNavItems}
      ariaLabel="Admin navigation"
      portalSubtitle="Admin Portal"
      homeHref={adminHomeHref}
      user={{ name: userAccess.name, email: userAccess.email }}
      signOutRedirectTo={ROUTES.AUTH.ADMIN_SIGN_IN}
    >
      {children}
    </PortalSidebarShell>
  );
}
