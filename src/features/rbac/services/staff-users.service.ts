import "server-only";
import type { Prisma } from "@prisma/client";
import { UNASSIGNED_ROLE_FILTER } from "@/features/rbac/constants/rbac.constants";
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
  const conditions: Prisma.UserWhereInput[] = [];
  if (search) {
    conditions.push({
      OR: [
        { name: { contains: search } },
        { email: { contains: search } },
        { userProfile: { is: { phone: { contains: search } } } },
        { customerProfile: { is: { phone: { contains: search } } } },
      ],
    });
  }
  if (roleFilter === UNASSIGNED_ROLE_FILTER) {
    conditions.push({
      AND: [
        { userRoles: { none: {} } },
        {
          userGroups: {
            none: {
              group: {
                groupRoles: { some: {} },
              },
            },
          },
        },
      ],
    });
  } else if (roleFilter) {
    conditions.push({
      OR: [
        { userRoles: { some: { role: { slug: roleFilter } } } },
        {
          userGroups: {
            some: {
              group: {
                groupRoles: { some: { role: { slug: roleFilter } } },
              },
            },
          },
        },
      ],
    });
  }

  const where: Prisma.UserWhereInput =
    conditions.length > 0 ? { AND: conditions } : {};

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
          userProfile: { select: { phone: true } },
          customerProfile: { select: { phone: true } },
          userRoles: {
            include: { role: { select: { id: true, name: true, slug: true } } },
          },
          userGroups: {
            include: {
              group: {
                include: {
                  groupRoles: {
                    include: {
                      role: { select: { id: true, name: true, slug: true } },
                    },
                  },
                },
              },
            },
          },
        },
      }),
      prisma.user.count({ where }),
    ]),
  ]);

  return { roles, users, total };
}
