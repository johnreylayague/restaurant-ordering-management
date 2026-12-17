import "server-only";
import { prisma } from "@/lib/prisma";

export async function getRestaurantSettings() {
  return prisma.restaurantSettings.findUnique({
    where: { id: 1 },
  });
}
