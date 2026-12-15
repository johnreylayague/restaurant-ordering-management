import Link from "next/link";
import type { ReactNode } from "react";
import { LuUtensilsCrossed, LuUser } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/shared/mode-toggle";
import {
  PERMISSIONS,
  hasAnyPermission,
} from "@/features/authentication/constants/permissions";
import { getCurrentUserAccess } from "@/features/authentication/services/rbac";
import { UserMenu } from "@/features/authentication/components/user-menu";
import { getPublishedNavigationCmsPages } from "@/features/cms/services/cms-page.service";

export default async function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [userAccess, cmsNavPages] = await Promise.all([
    getCurrentUserAccess(),
    getPublishedNavigationCmsPages(),
  ]);
  const canAccessStaffPortal = userAccess
    ? hasAnyPermission(userAccess.permissions, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.POS_ACCESS,
        PERMISSIONS.KDS_ACCESS,
      ])
    : false;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>Kusina Central</span>
          </Link>

          <nav
            aria-label="Customer navigation"
            className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex"
          >
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
            <Link href="/menu" className="transition-colors hover:text-foreground">
              Menu
            </Link>
            {cmsNavPages.map((page) => (
              <Link
                key={page.id}
                href={page.pathPattern}
                className="transition-colors hover:text-foreground"
              >
                {page.title}
              </Link>
            ))}
            {userAccess && (
              <Link href="/orders" className="transition-colors hover:text-foreground">
                Orders
              </Link>
            )}
            {canAccessStaffPortal && (
              <Link
                href="/staff"
                className="transition-colors hover:text-foreground"
              >
                Staff Portal
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <ModeToggle />
            {userAccess ? (
              <UserMenu name={userAccess.name} email={userAccess.email} />
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Sign in
                </Link>
                <Link href="/sign-up" className={buttonVariants({ size: "sm" })}>
                  <LuUser className="mr-1.5 h-4 w-4" aria-hidden="true" />
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t bg-muted/30">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} Kusina Central. All rights reserved.</p>
          <p>Prices in Philippine Peso (₱ PHP) • Delivery, Pickup &amp; Dine-in</p>
        </div>
      </footer>
    </div>
  );
}
