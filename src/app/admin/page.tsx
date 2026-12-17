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

export default async function AdminIndexPage() {
  const userAccess = await requireAuthenticatedUserAccess(
    ROUTES.AUTH.ADMIN_SIGN_IN,
  );
  if (!hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    redirect("/403");
  }

  const destination = await resolveFirstAccessiblePortalPath(
    userAccess.userId,
    "/admin",
  );
  redirect(destination);
}
