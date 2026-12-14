"use server";

import { z } from "zod";
import { getCurrentUserAccess } from "@/features/authentication/services/rbac";
import {
  PERMISSIONS,
  ROLE_SLUGS,
  hasPermission,
} from "@/features/authentication/constants/permissions";

const portalSchema = z.enum(["customer", "admin", "staff"]);

export type LoginPortal = z.infer<typeof portalSchema>;

export async function verifyPortalAccessAction(portal: LoginPortal): Promise<
  | { ok: true; redirectTo: string }
  | { ok: false; error: string }
> {
  const parsedPortal = portalSchema.parse(portal);
  const actor = await getCurrentUserAccess();

  if (!actor) {
    return { ok: false, error: "Authentication session not found." };
  }

  if (parsedPortal === "admin") {
    if (!hasPermission(actor.permissions, PERMISSIONS.ADMIN_ACCESS)) {
      return {
        ok: false,
        error: "This portal requires the admin.access permission.",
      };
    }
    return { ok: true, redirectTo: "/admin/staff" };
  }

  if (parsedPortal === "staff") {
    if (!hasPermission(actor.permissions, PERMISSIONS.STAFF_ACCESS)) {
      return {
        ok: false,
        error: "This portal requires the staff.access permission.",
      };
    }

    if (actor.roles.includes(ROLE_SLUGS.KITCHEN)) {
      return { ok: true, redirectTo: "/staff/kds" };
    }
    if (actor.roles.includes(ROLE_SLUGS.CASHIER)) {
      return { ok: true, redirectTo: "/staff/pos" };
    }
    if (actor.roles.includes(ROLE_SLUGS.RIDER)) {
      return { ok: true, redirectTo: "/staff/delivery" };
    }
    return { ok: true, redirectTo: "/staff" };
  }

  if (!hasPermission(actor.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    return {
      ok: false,
      error: "This portal requires the customer.access permission.",
    };
  }

  return { ok: true, redirectTo: "/" };
}
