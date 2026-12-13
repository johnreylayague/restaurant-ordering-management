import Link from "next/link";
import { LuReceipt } from "react-icons/lu";
import { prisma } from "@/lib/prisma";
import { requireAuthenticatedActor } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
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

export default async function CustomerOrdersPage() {
  const actor = await requireAuthenticatedActor("/sign-in");

  const profile = await prisma.customerProfile.findUnique({
    where: { userId: actor.userId },
  });

  const orders = profile
    ? await prisma.order.findMany({
        where: { customerProfileId: profile.id },
        orderBy: { createdAt: "desc" },
        include: { items: true },
        take: 50,
      })
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Orders"
        description="Track your active orders and view past receipts."
        actions={
          <Link href="/menu" className={buttonVariants({ size: "sm" })}>
            Order Again
          </Link>
        }
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<LuReceipt className="h-6 w-6" />}
          title="No orders yet"
          description="Browse our menu and place your first order."
          action={
            <Link href="/menu" className={buttonVariants()}>
              Browse Menu
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="font-mono text-base">
                    {order.orderNumber}
                  </CardTitle>
                  <CardDescription>
                    {order.fulfillmentType} • {order.items.length} item(s)
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge
                    status={
                      order.status === "COMPLETED"
                        ? "success"
                        : order.status === "CANCELLED" ||
                            order.status === "REJECTED"
                          ? "danger"
                          : "pending"
                    }
                    label={order.status}
                  />
                  <StatusBadge
                    status={
                      order.paymentStatus === "PAID" ? "success" : "warning"
                    }
                    label={order.paymentStatus}
                  />
                </div>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-2">
                <span className="font-mono text-base font-semibold tabular-nums">
                  {formatPHP(Number(order.totalAmount))}
                </span>
                <Link
                  href={`/orders/${order.id}`}
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View Details
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
