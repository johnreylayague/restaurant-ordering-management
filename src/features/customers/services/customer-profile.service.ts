import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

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
