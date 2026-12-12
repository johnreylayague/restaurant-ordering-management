"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const tableSchema = z.object({
  number: z.coerce.number().int().positive().max(999),
  label: z.string().trim().max(50).optional(),
});

const idSchema = z.coerce.number().int().positive();

export async function createTableAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = tableSchema.safeParse({
    number: formData.get("number"),
    label: formData.get("label") ?? undefined,
  });
  if (!parsed.success) return;

  const label =
    parsed.data.label && parsed.data.label.length > 0
      ? parsed.data.label
      : `Table ${parsed.data.number}`;

  await prisma.diningTable.upsert({
    where: { number: parsed.data.number },
    update: { label, active: true },
    create: { number: parsed.data.number, label },
  });

  revalidatePath("/admin/tables");
}

export async function deleteTableAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) return;

  await prisma.diningTable.deleteMany({
    where: { id: parsed.data },
  });

  revalidatePath("/admin/tables");
}
