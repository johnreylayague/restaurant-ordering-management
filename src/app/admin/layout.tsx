import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { LuClipboardList, LuStore, LuUtensilsCrossed } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions";
import { requireAuthenticatedUserAccess } from "@/features/authentication/services/rbac";
import {
  buildNavTree,
  getUserAccessiblePages,
} from "@/features/rbac/services/evaluator";
import { SignOutButton } from "@/features/authentication/components/sign-out-button";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { AdminSidebarNav } from "@/components/shared/admin-sidebar-nav";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await requireAuthenticatedUserAccess("/admin/sign-in");
  if (!hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    redirect("/");
  }

  const accessiblePages = await getUserAccessiblePages(
    userAccess.userId,
    "portal.admin.access",
  );
  const adminNavItems = buildNavTree(
    accessiblePages.filter((p) => p.pathPattern.startsWith("/admin/")),
    "",
  );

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
              <p className="text-xs text-muted-foreground">Admin Portal</p>
            </div>
          </div>
          <ModeToggle />
        </div>

        <AdminSidebarNav items={adminNavItems} />

        <div className="space-y-2 border-t p-3">
          <div className="px-2 py-1">
            <p className="truncate text-xs font-medium text-foreground">
              {userAccess.name}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {userAccess.email}
            </p>
          </div>
          <Link
            href="/staff"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "w-full",
            })}
          >
            <LuStore className="mr-2 h-4 w-4" aria-hidden="true" />
            Staff Operations
          </Link>
          <Link
            href="/"
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "w-full",
            })}
          >
            <LuClipboardList className="mr-2 h-4 w-4" aria-hidden="true" />
            Customer Storefront
          </Link>
          <SignOutButton />
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 sm:px-6 md:hidden">
          <Link href="/admin/staff" className="text-sm font-bold text-foreground">
            Kusina Central Admin
          </Link>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <Link
              href="/staff"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Staff
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
