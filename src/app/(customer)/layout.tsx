import Link from "next/link";
import type { ReactNode } from "react";
import { LuUtensilsCrossed, LuUser } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/shared/mode-toggle";
import {
  PERMISSIONS,
  hasAnyPermission,
} from "@/features/authentication/constants/permissions.constants";
import { getCurrentUserAccess } from "@/features/authentication/services/access-control.service";
import { UserMenu } from "@/features/authentication/components/user-menu";
import { CustomerNav } from "@/features/navigation/components/customer-nav";
import { MobileNav } from "@/features/navigation/components/mobile-nav";
import {
  getCustomerAccountNavTree,
  getCustomerNavTree,
} from "@/features/navigation/services/customer-nav.service";
import { ROUTES } from "@/lib/constants/routes";

export default async function CustomerLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await getCurrentUserAccess();
  const [navTree, accountNavTree] = await Promise.all([
    getCustomerNavTree(),
    getCustomerAccountNavTree(userAccess?.userId ?? null),
  ]);
  const canAccessStaffPortal = userAccess
    ? hasAnyPermission(userAccess.permissions, [
        PERMISSIONS.ADMIN_ACCESS,
        PERMISSIONS.POS_VIEW,
        PERMISSIONS.KDS_VIEW,
      ])
    : false;
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex shrink-0 items-center gap-2">
            <MobileNav
              items={navTree}
              accountItems={accountNavTree}
              showStaffPortal={canAccessStaffPortal}
            />
            <Link
              href="/"
              className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>Kusina Central</span>
            </Link>
          </div>

          <CustomerNav items={navTree} showStaffPortal={canAccessStaffPortal} />

          <div className="flex shrink-0 items-center gap-2">
            <ModeToggle />
            {userAccess ? (
              <UserMenu
                name={userAccess.name}
                email={userAccess.email}
                items={accountNavTree}
              />
            ) : (
              <>
                <Link
                  href={ROUTES.AUTH.SIGN_IN}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Sign in
                </Link>
                <Link href={ROUTES.AUTH.SIGN_UP} className={buttonVariants({ size: "sm" })}>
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
          <p>Â© {new Date().getFullYear()} Kusina Central. All rights reserved.</p>
          <p>Prices in Philippine Peso (â‚± PHP) â€¢ Delivery, Pickup &amp; Dine-in</p>
        </div>
      </footer>
    </div>
  );
}
