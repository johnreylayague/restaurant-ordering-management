import { OrderStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AutoRefresh } from "@/app/orders/[code]/auto-refresh";
import { updateOrderStatusAction } from "./actions";

export default async function AdminOrdersPage() {
  await requireAdmin();

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { items: true },
  });

  const activeCount = orders.filter(
    (o) => o.status === "PENDING" || o.status === "PREPARING" || o.status === "READY"
  ).length;
  const totalRevenueCents = orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((sum, o) => sum + o.totalCents, 0);

  return (
    <div className="space-y-6">
      <AutoRefresh intervalMs={8000} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-950">Order Queue</h1>
          <p className="text-sm text-neutral-600">
            Live incoming orders from table QR codes.
          </p>
        </div>

        <div className="flex gap-3">
          <Card className="px-4 py-2">
            <p className="text-xs text-neutral-500">Active Orders</p>
            <p className="text-lg font-bold text-neutral-950">{activeCount}</p>
          </Card>
          <Card className="px-4 py-2">
            <p className="text-xs text-neutral-500">Total Sales</p>
            <p className="text-lg font-bold text-neutral-950">
              {formatPrice(totalRevenueCents)}
            </p>
          </Card>
        </div>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-neutral-500">
            No orders yet. Scan a table QR code to place the first order.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">{order.code}</CardTitle>
                  <Badge variant="outline">Table #{order.tableNumber}</Badge>
                  <Badge
                    variant={
                      order.status === "READY" || order.status === "SERVED"
                        ? "success"
                        : order.status === "CANCELLED"
                          ? "destructive"
                          : "warning"
                    }
                  >
                    {order.status}
                  </Badge>
                </div>
                <span className="font-bold text-neutral-950">
                  {formatPrice(order.totalCents)}
                </span>
              </CardHeader>
              <CardContent className="space-y-3">
                <ul className="space-y-1 text-sm text-neutral-700">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.itemName} (
                      {formatPrice(item.unitPriceCents * item.quantity)})
                    </li>
                  ))}
                </ul>

                {order.customerNote && (
                  <p className="rounded bg-neutral-100 px-2.5 py-1.5 text-xs text-neutral-700">
                    Note: {order.customerNote}
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  {order.status === OrderStatus.PENDING && (
                    <form action={updateOrderStatusAction}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={OrderStatus.PREPARING}
                      />
                      <Button size="sm" type="submit">
                        Start Preparing
                      </Button>
                    </form>
                  )}
                  {order.status === OrderStatus.PREPARING && (
                    <form action={updateOrderStatusAction}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={OrderStatus.READY}
                      />
                      <Button size="sm" type="submit">
                        Mark Ready
                      </Button>
                    </form>
                  )}
                  {order.status === OrderStatus.READY && (
                    <form action={updateOrderStatusAction}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={OrderStatus.SERVED}
                      />
                      <Button size="sm" type="submit">
                        Mark Served
                      </Button>
                    </form>
                  )}
                  {order.status !== OrderStatus.SERVED &&
                    order.status !== OrderStatus.CANCELLED && (
                      <form action={updateOrderStatusAction}>
                        <input type="hidden" name="orderId" value={order.id} />
                        <input
                          type="hidden"
                          name="status"
                          value={OrderStatus.CANCELLED}
                        />
                        <Button variant="outline" size="sm" type="submit">
                          Cancel
                        </Button>
                      </form>
                    )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
