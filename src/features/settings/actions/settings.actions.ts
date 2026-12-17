"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";

const settingsSchema = z.object({
  taxRate: z.coerce.number().min(0).max(50),
  taxInclusive: z.boolean(),
  defaultDeliveryFee: z.coerce.number().min(0).max(10000),
  allowNegativeStock: z.boolean(),
});

export async function updateRestaurantSettingsAction(
  input: z.infer<typeof settingsSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.SETTINGS_MANAGE);
  const parsed = settingsSchema.parse(input);

  await prisma.restaurantSettings.upsert({
    where: { id: 1 },
    update: parsed,
    create: {
      id: 1,
      restaurantName: "Kusina Central",
      ...parsed,
    },
  });

  await recordAuditLog({
    actorId: userAccess.userId,
    action: "SETTINGS_UPDATED",
    entityType: "RestaurantSettings",
    entityId: "1",
    metadata: parsed,
  });

  revalidatePath("/staff/settings");
}
