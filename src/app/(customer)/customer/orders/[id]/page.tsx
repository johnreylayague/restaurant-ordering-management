import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  requireActivePage,
  requireAuthenticatedUserAccess,
} from "@/features/authentication/services/access-control.service";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPHP } from "@/lib/currency";

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireActivePage("/customer/orders/[id]");
  const { id } = await params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    notFound();
  }
  const userAccess = await requireAuthenticatedUserAccess("/sign-in");

  const profile = await prisma.customerProfile.findUnique({
    where: { userId: userAccess.userId },
  });

  if (!profile) {
    notFound();
  }

  const order = await prisma.order.findFirst({
    where: { id: orderId, customerProfileId: profile.id },
    include: {
      items: { include: { addons: true } },
      statusHistory: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNumber}`}
        description={`${order.fulfillmentType} • Payment: ${order.paymentStatus}`}
        actions={
          <Link
            href="/orders"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Back to Orders
          </Link>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Items</CardTitle>
            <CardDescription>Snapshot of your ordered items</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between border-b pb-2 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {item.quantity}x {item.productNameSnapshot}
                    {item.variantNameSnapshot
                      ? ` (${item.variantNameSnapshot})`
                      : ""}
                  </p>
                  {item.addons.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      +{" "}
                      {item.addons.map((a) => a.addonNameSnapshot).join(", ")}
                    </p>
                  )}
                </div>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(item.lineTotal))}
                </span>
              </div>
            ))}
            <div className="space-y-1 pt-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.subtotal))}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.deliveryFee))}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-foreground">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.totalAmount))}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Status Timeline</CardTitle>
            <CardDescription>Live progress from our kitchen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.statusHistory.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between border-b pb-2 text-sm"
              >
                <div>
                  <StatusBadge status="pending" label={h.toStatus} />
                  {h.reason && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {h.reason}
                    </p>
                  )}
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {h.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
