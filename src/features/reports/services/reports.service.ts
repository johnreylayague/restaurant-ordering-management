import "server-only";
import { prisma } from "@/lib/prisma";

export async function getOperationsReport() {
  const [orderSummary, paymentBreakdown, lowStockItems] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { notIn: ["CANCELLED", "REJECTED"] } },
      _count: { id: true },
      _sum: { totalAmount: true },
    }),
    prisma.payment.groupBy({
      by: ["method", "status"],
      _count: { id: true },
      _sum: { amount: true },
    }),
    prisma.inventoryItem.findMany({
      where: { isActive: true },
      orderBy: { currentStock: "asc" },
      take: 20,
    }),
  ]);

  const lowStockAlerts = lowStockItems.filter(
    (item) =>
      Number(item.currentStock) - Number(item.reservedStock) <=
      Number(item.reorderLevel),
  );

  return {
    totalOrders: orderSummary._count.id,
    grossSales: Number(orderSummary._sum.totalAmount ?? 0),
    paymentBreakdown: paymentBreakdown.map((row) => ({
      method: row.method,
      status: row.status,
      count: row._count.id,
      amount: Number(row._sum.amount ?? 0),
    })),
    lowStockCount: lowStockAlerts.length,
    lowStockAlerts,
  };
}
