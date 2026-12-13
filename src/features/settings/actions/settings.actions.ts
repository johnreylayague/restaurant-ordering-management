"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { assertPermission } from "@/features/authentication/services/rbac";
import { recordAuditLog } from "@/features/authentication/services/audit";

const settingsSchema = z.object({
  taxRate: z.coerce.number().min(0).max(50),
  taxInclusive: z.boolean(),
  defaultDeliveryFee: z.coerce.number().min(0).max(10000),
  allowNegativeStock: z.boolean(),
});

export async function updateRestaurantSettingsAction(
  input: z.infer<typeof settingsSchema>,
) {
  const actor = await assertPermission(PERMISSIONS.SETTINGS_MANAGE);
  const parsed = settingsSchema.parse(input);

  await prisma.restaurantSettings.upsert({
    where: { id: "default" },
    update: parsed,
    create: {
      id: "default",
      restaurantName: "Kusina Central",
      ...parsed,
    },
  });

  await recordAuditLog({
    actorId: actor.userId,
    action: "SETTINGS_UPDATED",
    entityType: "RestaurantSettings",
    entityId: "default",
    metadata: parsed,
  });

  revalidatePath("/staff/settings");
}
