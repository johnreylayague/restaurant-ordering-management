"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  clearActivePortalCookie,
  getCurrentUserAccess,
  resolveFirstAccessiblePortalPath,
  setActivePortalCookie,
} from "@/features/authentication/services/access-control.service";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";

const portalSchema = z.enum(["customer", "admin", "staff"]);

export type LoginPortal = z.infer<typeof portalSchema>;

export async function verifyPortalAccessAction(portal: LoginPortal): Promise<
  | { ok: true; redirectTo: string }
  | { ok: false; error: string }
> {
  const parsedPortal = portalSchema.parse(portal);
  const userAccess = await getCurrentUserAccess();

  if (!userAccess) {
    return { ok: false, error: "Authentication session not found." };
  }

  if (parsedPortal === "admin") {
    if (!hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
      return {
        ok: false,
        error: `This portal requires the ${PERMISSIONS.ADMIN_ACCESS} permission.`,
      };
    }
    const redirectTo = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      "/admin",
    );
    await setActivePortalCookie("admin");
    return { ok: true, redirectTo };
  }

  if (parsedPortal === "staff") {
    if (!hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
      return {
        ok: false,
        error: `This portal requires the ${PERMISSIONS.STAFF_ACCESS} permission.`,
      };
    }

    const redirectTo = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      "/staff",
    );
    await setActivePortalCookie("staff");
    return { ok: true, redirectTo };
  }

  if (!hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    return {
      ok: false,
      error: `This portal requires the ${PERMISSIONS.CUSTOMER_ACCESS} permission.`,
    };
  }

  await setActivePortalCookie("customer");
  return { ok: true, redirectTo: "/" };
}

export async function selectPortalAction(portal: LoginPortal): Promise<void> {
  const result = await verifyPortalAccessAction(portal);
  if (!result.ok) {
    redirect("/forbidden");
  }
  redirect(result.redirectTo);
}

export async function clearActivePortalCookieAction(): Promise<void> {
  await clearActivePortalCookie();
}
