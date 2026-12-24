"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  addressSchema,
  type CustomerAddressInput,
} from "@/features/customers/schemas/customer-profile.schema";

const addressIdSchema = z.coerce.number().int().positive();

export type { CustomerAddressInput };

export async function createCustomerAddressAction(input: CustomerAddressInput) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_PROFILE_VIEW);
  const parsed = addressSchema.parse(input);

  const created = await prisma.$transaction(async (tx) => {
    const profile = await tx.customerProfile.upsert({
      where: { userId: userAccess.userId },
      update: {},
      create: { userId: userAccess.userId, fullName: userAccess.name },
    });

    if (parsed.isDefault) {
      await tx.address.updateMany({
        where: { customerProfileId: profile.id },
        data: { isDefault: false },
      });
    }

    return tx.address.create({
      data: {
        customerProfileId: profile.id,
        label: parsed.label,
        street: parsed.street,
        barangay: parsed.barangay,
        city: parsed.city,
        province: parsed.province,
        postalCode: parsed.postalCode ?? null,
        deliveryNotes: parsed.deliveryNotes ?? null,
        latitude: parsed.latitude ?? null,
        longitude: parsed.longitude ?? null,
        isDefault: parsed.isDefault,
      },
    });
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
  return { id: created.id };
}

export async function updateCustomerAddressAction(
  addressId: number,
  input: CustomerAddressInput,
) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_PROFILE_VIEW);
  const id = addressIdSchema.parse(addressId);
  const parsed = addressSchema.parse(input);

  const updated = await prisma.$transaction(async (tx) => {
    const profile = await tx.customerProfile.findUnique({
      where: { userId: userAccess.userId },
      select: { id: true },
    });
    if (!profile) {
      throw new Error("Customer profile not found.");
    }

    const existing = await tx.address.findFirst({
      where: { id, customerProfileId: profile.id },
      select: { id: true },
    });
    if (!existing) {
      throw new Error("Address not found.");
    }

    if (parsed.isDefault) {
      await tx.address.updateMany({
        where: { customerProfileId: profile.id, id: { not: id } },
        data: { isDefault: false },
      });
    }

    return tx.address.update({
      where: { id },
      data: {
        label: parsed.label,
        street: parsed.street,
        barangay: parsed.barangay,
        city: parsed.city,
        province: parsed.province,
        postalCode: parsed.postalCode ?? null,
        deliveryNotes: parsed.deliveryNotes ?? null,
        latitude: parsed.latitude ?? null,
        longitude: parsed.longitude ?? null,
        isDefault: parsed.isDefault,
      },
    });
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
  return { id: updated.id };
}

export async function setDefaultCustomerAddressAction(addressId: number) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_PROFILE_VIEW);
  const id = addressIdSchema.parse(addressId);

  await prisma.$transaction(async (tx) => {
    const profile = await tx.customerProfile.findUnique({
      where: { userId: userAccess.userId },
      select: { id: true },
    });
    if (!profile) {
      throw new Error("Customer profile not found.");
    }

    const existing = await tx.address.findFirst({
      where: { id, customerProfileId: profile.id },
      select: { id: true },
    });
    if (!existing) {
      throw new Error("Address not found.");
    }

    await tx.address.updateMany({
      where: { customerProfileId: profile.id },
      data: { isDefault: false },
    });

    await tx.address.update({
      where: { id },
      data: { isDefault: true },
    });
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
}

export async function deleteCustomerAddressAction(addressId: number) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_PROFILE_VIEW);
  const id = addressIdSchema.parse(addressId);

  await prisma.$transaction(async (tx) => {
    const profile = await tx.customerProfile.findUnique({
      where: { userId: userAccess.userId },
      select: { id: true },
    });
    if (!profile) {
      throw new Error("Customer profile not found.");
    }

    const existing = await tx.address.findFirst({
      where: { id, customerProfileId: profile.id },
      select: { id: true, isDefault: true },
    });
    if (!existing) {
      throw new Error("Address not found.");
    }

    await tx.address.delete({ where: { id } });

    if (existing.isDefault) {
      const nextDefault = await tx.address.findFirst({
        where: { customerProfileId: profile.id },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true },
      });
      if (nextDefault) {
        await tx.address.update({
          where: { id: nextDefault.id },
          data: { isDefault: true },
        });
      }
    }
  });

  revalidatePath("/customer/profile");
  revalidatePath("/menu");
}
