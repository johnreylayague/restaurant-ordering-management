import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface CustomerProfileDetails {
  userId: string;
  name: string;
  email: string;
  phone: string;
}

export async function getCustomerProfileDetails(
  userId: string,
): Promise<CustomerProfileDetails | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      userProfile: { select: { phone: true } },
      customerProfile: { select: { phone: true } },
    },
  });

  if (!user) {
    return null;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: user.userProfile?.phone ?? user.customerProfile?.phone ?? "",
  };
}

export async function updateCustomerProfile(params: {
  userId: string;
  name: string;
  phone?: string;
}): Promise<CustomerProfileDetails> {
  const normalizedPhone = params.phone?.trim() || null;

  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: params.userId },
      data: { name: params.name },
      select: { id: true, name: true, email: true },
    });

    await tx.userProfile.upsert({
      where: { userId: params.userId },
      update: { phone: normalizedPhone },
      create: { userId: params.userId, phone: normalizedPhone },
    });

    await tx.customerProfile.upsert({
      where: { userId: params.userId },
      update: {
        fullName: params.name,
        phone: normalizedPhone,
      },
      create: {
        userId: params.userId,
        fullName: params.name,
        email: updatedUser.email,
        phone: normalizedPhone,
      },
    });

    return {
      userId: updatedUser.id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: normalizedPhone ?? "",
    };
  });
}

export interface ListCustomerAddressesParams {
  userId: string;
  search?: string;
  skip: number;
  take: number;
}

export async function listCustomerAddresses({
  userId,
  search,
  skip,
  take,
}: ListCustomerAddressesParams) {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    return { addresses: [], total: 0 };
  }

  const where: Prisma.AddressWhereInput = { customerProfileId: profile.id };
  if (search) {
    where.OR = [
      { label: { contains: search } },
      { street: { contains: search } },
      { barangay: { contains: search } },
      { city: { contains: search } },
    ];
  }

  const [addresses, total] = await prisma.$transaction([
    prisma.address.findMany({
      where,
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }, { id: "desc" }],
      skip,
      take,
    }),
    prisma.address.count({ where }),
  ]);

  return { addresses, total };
}
