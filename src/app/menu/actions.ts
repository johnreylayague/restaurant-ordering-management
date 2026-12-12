"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const placeOrderSchema = z.object({
  tableNumber: z.coerce.number().int().positive().max(999),
  customerNote: z.string().trim().max(250).default(""),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Please add at least one item to your order."),
});

export interface PlaceOrderResult {
  error?: string;
}

export async function placeOrderAction(input: {
  tableNumber: number;
  customerNote: string;
  items: { menuItemId: number; quantity: number }[];
}): Promise<PlaceOrderResult> {
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid order." };
  }

  const itemIds = parsed.data.items.map((i) => i.menuItemId);
  const dbItems = await prisma.menuItem.findMany({
    where: { id: { in: itemIds }, available: true },
  });

  if (dbItems.length !== itemIds.length) {
    return { error: "One or more selected items are no longer available." };
  }

  const itemMap = new Map(dbItems.map((item) => [item.id, item]));

  // Compute totals strictly server-side (OWASP A08)
  let totalCents = 0;
  const orderItemsData = parsed.data.items.map((reqItem) => {
    const dbItem = itemMap.get(reqItem.menuItemId)!;
    totalCents += dbItem.priceCents * reqItem.quantity;
    return {
      menuItemId: dbItem.id,
      itemName: dbItem.name,
      unitPriceCents: dbItem.priceCents,
      quantity: reqItem.quantity,
    };
  });

  const code = `ORD-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  await prisma.$transaction(async (tx) => {
    await tx.order.create({
      data: {
        code,
        tableNumber: parsed.data.tableNumber,
        totalCents,
        customerNote: parsed.data.customerNote,
        items: {
          create: orderItemsData,
        },
      },
    });
  });

  revalidatePath("/admin/orders");
  redirect(`/orders/${code}`);
}
