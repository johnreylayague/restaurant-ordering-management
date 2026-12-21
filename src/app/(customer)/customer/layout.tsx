import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireAuthenticatedUserAccess } from "@/features/authentication/services/access-control.service";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import { ROUTES } from "@/lib/constants/routes";

export const dynamic = "force-dynamic";

export default async function CustomerProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const userAccess = await requireAuthenticatedUserAccess(ROUTES.AUTH.SIGN_IN);
  if (!hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    redirect("/forbidden");
  }

  return <>{children}</>;
}
