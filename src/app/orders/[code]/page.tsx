import Link from "next/link";
import { notFound } from "next/navigation";
import { LuCircleCheck, LuClock, LuUtensils } from "react-icons/lu";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AutoRefresh } from "./auto-refresh";

const STEPS = ["PENDING", "PREPARING", "READY", "SERVED"] as const;

export default async function OrderTrackerPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;

  const order = await prisma.order.findUnique({
    where: { code },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const currentIndex = STEPS.indexOf(
    order.status as (typeof STEPS)[number]
  );

  return (
    <main className="mx-auto min-h-screen max-w-xl space-y-6 p-6">
      <AutoRefresh intervalMs={5000} />

      <div className="space-y-1 text-center">
        <Badge variant="outline">Table #{order.tableNumber}</Badge>
        <h1 className="text-2xl font-bold text-neutral-950">
          Order {order.code}
        </h1>
        <p className="text-sm text-neutral-600">
          Status updates automatically. Pay at the counter when ready.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2 text-base">
            <LuClock className="h-5 w-5" aria-hidden="true" />
            Live Status
          </CardTitle>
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
        </CardHeader>
        <CardContent>
          {order.status === "CANCELLED" ? (
            <p className="text-sm text-red-600">
              This order was cancelled. Please check with the counter.
            </p>
          ) : (
            <ol className="grid grid-cols-4 gap-2 text-center text-xs">
              {STEPS.map((step, idx) => {
                const done = currentIndex >= idx;
                return (
                  <li
                    key={step}
                    className={`flex flex-col items-center gap-1 rounded-lg border p-2 ${
                      done
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-200 bg-neutral-50 text-neutral-500"
                    }`}
                  >
                    <LuCircleCheck className="h-4 w-4" aria-hidden="true" />
                    <span className="font-medium">{step}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <LuUtensils className="h-5 w-5" aria-hidden="true" />
            Order Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <ul className="divide-y divide-neutral-200 text-sm">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-2"
              >
                <span>
                  {item.quantity} × {item.itemName}
                </span>
                <span className="font-medium">
                  {formatPrice(item.unitPriceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          {order.customerNote && (
            <p className="rounded-md bg-neutral-100 p-2 text-xs text-neutral-700">
              Note: {order.customerNote}
            </p>
          )}

          <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-base font-bold">
            <span>Total</span>
            <span>{formatPrice(order.totalCents)}</span>
          </div>
        </CardContent>
      </Card>

      <div className="text-center">
        <Link
          href={`/menu?table=${order.tableNumber}`}
          className="text-sm font-medium text-neutral-800 underline-offset-4 hover:underline"
        >
          Order more items for Table #{order.tableNumber}
        </Link>
      </div>
    </main>
  );
}
