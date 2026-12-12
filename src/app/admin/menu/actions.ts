"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const categorySchema = z.object({
  name: z.string().trim().min(1).max(60),
});

const menuItemSchema = z.object({
  name: z.string().trim().min(1).max(100),
  description: z.string().trim().max(300).default(""),
  price: z.coerce.number().positive().max(10000),
  categoryId: z.coerce.number().int().positive(),
});

const idSchema = z.coerce.number().int().positive();

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = categorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return;

  await prisma.category.upsert({
    where: { name: parsed.data.name },
    update: {},
    create: { name: parsed.data.name },
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}

export async function createMenuItemAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = menuItemSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
  });
  if (!parsed.success) return;

  await prisma.menuItem.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      priceCents: Math.round(parsed.data.price * 100),
      categoryId: parsed.data.categoryId,
    },
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}

export async function toggleMenuItemAvailabilityAction(
  formData: FormData
): Promise<void> {
  await requireAdmin();
  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) return;

  const existing = await prisma.menuItem.findUnique({
    where: { id: parsed.data },
  });
  if (!existing) return;

  await prisma.menuItem.update({
    where: { id: parsed.data },
    data: { available: !existing.available },
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}

export async function deleteMenuItemAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) return;

  await prisma.menuItem.deleteMany({
    where: { id: parsed.data },
  });

  revalidatePath("/admin/menu");
  revalidatePath("/menu");
}
