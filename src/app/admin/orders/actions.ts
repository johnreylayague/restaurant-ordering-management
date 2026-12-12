"use server";

import { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const updateStatusSchema = z.object({
  orderId: z.coerce.number().int().positive(),
  status: z.nativeEnum(OrderStatus),
});

export async function updateOrderStatusAction(
  formData: FormData
): Promise<void> {
  await requireAdmin();

  const parsed = updateStatusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });
  if (!parsed.success) return;

  const updated = await prisma.order.update({
    where: { id: parsed.data.orderId },
    data: { status: parsed.data.status },
    select: { code: true },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/orders/${updated.code}`);
}
