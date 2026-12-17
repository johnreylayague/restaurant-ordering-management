import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export interface ListStaffUsersParams {
  search?: string;
  roleFilter?: string;
  skip: number;
  take: number;
}

export async function listStaffUsersWithRoles({
  search,
  roleFilter,
  skip,
  take,
}: ListStaffUsersParams) {
  const where: Prisma.UserWhereInput = {};
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { email: { contains: search } },
    ];
  }
  if (roleFilter === "CUSTOMER") {
    where.userRoles = { none: {} };
  } else if (roleFilter) {
    where.userRoles = { some: { role: { slug: roleFilter } } };
  }

  const [roles, [users, total]] = await Promise.all([
    prisma.role.findMany({
      orderBy: { name: "asc" },
      select: { slug: true, name: true },
    }),
    prisma.$transaction([
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip,
        take,
        include: {
          userRoles: {
            include: { role: { select: { name: true, slug: true } } },
          },
        },
      }),
      prisma.user.count({ where }),
    ]),
  ]);

  return { roles, users, total };
}
