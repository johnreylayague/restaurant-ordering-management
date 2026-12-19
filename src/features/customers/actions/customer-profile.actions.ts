"use server";

import { revalidatePath } from "next/cache";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  updateCustomerProfileSchema,
  type UpdateCustomerProfileInput,
} from "@/features/customers/schemas/customer-profile.schema";
import { updateCustomerProfile } from "@/features/customers/services/customer-profile.service";

export async function updateCustomerProfileAction(
  input: UpdateCustomerProfileInput,
): Promise<
  | { ok: true; data: { name: string; phone: string } }
  | { ok: false; error: string }
> {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_PROFILE_VIEW);

  const parsed = updateCustomerProfileSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid profile details.",
    };
  }

  try {
    const updated = await updateCustomerProfile({
      userId: userAccess.userId,
      name: parsed.data.name,
      phone: parsed.data.phone,
    });

    revalidatePath("/customer/profile");
    return {
      ok: true,
      data: {
        name: updated.name,
        phone: updated.phone,
      },
    };
  } catch {
    return {
      ok: false,
      error: "Could not update your profile. Please try again.",
    };
  }
}
