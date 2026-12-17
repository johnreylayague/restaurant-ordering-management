"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import {
  getCurrentUserAccess,
  setActivePortalCookie,
} from "@/features/authentication/services/access-control.service";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions.constants";
import { getUserAccessiblePages } from "@/features/rbac/services/access-evaluation.service";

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
        error: "This portal requires the admin.access permission.",
      };
    }
    const pages = await getUserAccessiblePages(userAccess.userId);
    const adminPage = pages.find((p) => p.pathPattern.startsWith("/admin"));
    await setActivePortalCookie("admin");
    return { ok: true, redirectTo: adminPage?.pathPattern ?? pages[0]?.pathPattern ?? "/403" };
  }

  if (parsedPortal === "staff") {
    if (!hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
      return {
        ok: false,
        error: "This portal requires the staff.access permission.",
      };
    }

    const pages = await getUserAccessiblePages(userAccess.userId);
    const staffPage = pages.find((p) => p.pathPattern.startsWith("/staff"));
    await setActivePortalCookie("staff");
    return { ok: true, redirectTo: staffPage?.pathPattern ?? pages[0]?.pathPattern ?? "/403" };
  }

  if (!hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    return {
      ok: false,
      error: "This portal requires the customer.access permission.",
    };
  }

  await setActivePortalCookie("customer");
  return { ok: true, redirectTo: "/" };
}

export async function selectPortalAction(portal: LoginPortal): Promise<void> {
  const result = await verifyPortalAccessAction(portal);
  if (!result.ok) {
    redirect("/403");
  }
  redirect(result.redirectTo);
}
