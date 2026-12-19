import "server-only";
import { prisma } from "@/lib/prisma";

export async function listActiveCategoriesWithProducts() {
  return prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      products: {
        where: { isAvailable: true },
        orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
        include: {
          images: {
            orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
          },
          variants: {
            where: { isAvailable: true },
            orderBy: { sortOrder: "asc" },
          },
          addonGroups: {
            orderBy: { sortOrder: "asc" },
            include: {
              addonGroup: {
                include: {
                  addons: {
                    where: { isAvailable: true },
                    orderBy: { sortOrder: "asc" },
                  },
                },
              },
            },
          },
        },
      },
    },
  });
}

export async function listAllCatalogForAdmin() {
  const [categories, products, addonGroups] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { products: true } } },
    }),
    prisma.product.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      include: {
        category: { select: { id: true, name: true } },
        images: {
          orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }, { id: "asc" }],
        },
        variants: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.addonGroup.findMany({
      orderBy: { name: "asc" },
      include: { addons: { orderBy: { sortOrder: "asc" } } },
    }),
  ]);

  return { categories, products, addonGroups };
}
