import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LuArrowLeft, LuUtensilsCrossed } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";
import { ModeToggle } from "@/components/shared/mode-toggle";
import {
  PERMISSIONS,
  ROLE_SLUGS,
  hasPermission,
} from "@/features/authentication/constants/permissions";
import { getCurrentUserAccess } from "@/features/authentication/services/rbac";

export default async function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await getCurrentUserAccess();
  if (userAccess) {
    if (hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
      redirect("/admin/staff");
    }
    if (hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
      if (userAccess.roles.includes(ROLE_SLUGS.KITCHEN)) {
        redirect("/staff/kds");
      }
      if (userAccess.roles.includes(ROLE_SLUGS.CASHIER)) {
        redirect("/staff/pos");
      }
      if (userAccess.roles.includes(ROLE_SLUGS.RIDER)) {
        redirect("/staff/delivery");
      }
      redirect("/staff");
    }
    redirect("/");
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="absolute left-4 top-4">
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <LuArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
      <div className="absolute right-4 top-4">
        <ModeToggle />
      </div>
      <Link
        href="/"
        className="mb-8 flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>Kusina Central</span>
      </Link>
      <main className="w-full max-w-md">{children}</main>
    </div>
  );
}
