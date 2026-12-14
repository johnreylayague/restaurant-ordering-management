"use server";

import { z } from "zod";
import { getCurrentUserAccess } from "@/features/authentication/services/rbac";
import {
  PERMISSIONS,
  hasPermission,
} from "@/features/authentication/constants/permissions";
import { getUserAccessiblePages } from "@/features/rbac/services/evaluator";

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
    const pages = await getUserAccessiblePages(
      userAccess.userId,
      PERMISSIONS.ADMIN_ACCESS,
    );
    return { ok: true, redirectTo: pages[0]?.pathPattern ?? "/403" };
  }

  if (parsedPortal === "staff") {
    if (!hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
      return {
        ok: false,
        error: "This portal requires the staff.access permission.",
      };
    }

    const pages = await getUserAccessiblePages(
      userAccess.userId,
      PERMISSIONS.STAFF_ACCESS,
    );
    return { ok: true, redirectTo: pages[0]?.pathPattern ?? "/403" };
  }

  if (!hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    return {
      ok: false,
      error: "This portal requires the customer.access permission.",
    };
  }

  return { ok: true, redirectTo: "/" };
}
