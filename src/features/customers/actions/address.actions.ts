"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserAccess } from "@/features/authentication/services/access-control.service";

const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(50),
  street: z.string().trim().min(5, "Street address is required").max(250),
  barangay: z.string().trim().min(1, "Barangay is required").max(120),
  city: z.string().trim().min(2, "City is required").max(120),
  province: z.string().trim().min(2, "Province is required").max(120),
  postalCode: z.string().trim().max(20).optional().nullable(),
  deliveryNotes: z.string().trim().max(300).optional().nullable(),
  isDefault: z.boolean().default(false),
});

export type CustomerAddressInput = z.infer<typeof addressSchema>;

export async function createCustomerAddressAction(input: CustomerAddressInput) {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  const parsed = addressSchema.parse(input);

  const profile = await prisma.customerProfile.upsert({
    where: { userId: userAccess.userId },
    update: {},
    create: { userId: userAccess.userId, fullName: userAccess.name },
  });

  if (parsed.isDefault) {
    await prisma.address.updateMany({
      where: { customerProfileId: profile.id },
      data: { isDefault: false },
    });
  }

  const created = await prisma.address.create({
    data: {
      customerProfileId: profile.id,
      label: parsed.label,
      street: parsed.street,
      barangay: parsed.barangay,
      city: parsed.city,
      province: parsed.province,
      postalCode: parsed.postalCode ?? null,
      deliveryNotes: parsed.deliveryNotes ?? null,
      isDefault: parsed.isDefault,
    },
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
  return { id: created.id };
}

export async function deleteCustomerAddressAction(addressId: number) {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  const id = z.coerce.number().int().positive().parse(addressId);

  const profile = await prisma.customerProfile.findUnique({
    where: { userId: userAccess.userId },
  });
  if (!profile) {
    throw new Error("Customer profile not found.");
  }

  await prisma.address.deleteMany({
    where: { id, customerProfileId: profile.id },
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
}
