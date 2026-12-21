import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { redirect } from "next/navigation";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import {
  requireAuthenticatedUserAccess,
  resolveFirstAccessiblePortalPath,
} from "@/features/authentication/services/access-control.service";
import { ROUTES } from "@/lib/constants/routes";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin");
}

export default async function AdminIndexPage() {
  const userAccess = await requireAuthenticatedUserAccess(
    ROUTES.AUTH.ADMIN_SIGN_IN,
  );
  if (!hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    redirect("/forbidden");
  }

  const destination = await resolveFirstAccessiblePortalPath(
    userAccess.userId,
    "/admin",
  );
  redirect(destination);
}
