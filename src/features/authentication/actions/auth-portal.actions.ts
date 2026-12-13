"use server";

import { z } from "zod";
import { getCurrentActor } from "@/features/authentication/services/rbac";
import { ROLE_SLUGS } from "@/features/authentication/constants/permissions";

const portalSchema = z.enum(["customer", "admin", "staff"]);

export type LoginPortal = z.infer<typeof portalSchema>;

export async function verifyPortalAccessAction(portal: LoginPortal): Promise<
  | { ok: true; redirectTo: string }
  | { ok: false; error: string }
> {
  const parsedPortal = portalSchema.parse(portal);
  const actor = await getCurrentActor();

  if (!actor) {
    return { ok: false, error: "Authentication session not found." };
  }

  if (parsedPortal === "admin") {
    if (!actor.roles.includes(ROLE_SLUGS.ADMIN)) {
      return {
        ok: false,
        error: "This portal is restricted to Administrators.",
      };
    }
    return { ok: true, redirectTo: "/admin/staff" };
  }

  if (parsedPortal === "staff") {
    const staffRoles = [
      ROLE_SLUGS.ADMIN,
      ROLE_SLUGS.MANAGER,
      ROLE_SLUGS.CASHIER,
      ROLE_SLUGS.KITCHEN,
      ROLE_SLUGS.RIDER,
    ];
    const hasStaffRole = actor.roles.some((r) =>
      staffRoles.includes(r as (typeof staffRoles)[number]),
    );
    if (!hasStaffRole) {
      return {
        ok: false,
        error: "This portal is restricted to restaurant staff.",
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

  return { ok: true, redirectTo: "/" };
}
