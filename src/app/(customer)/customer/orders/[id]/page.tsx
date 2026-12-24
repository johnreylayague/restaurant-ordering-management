import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { FulfillmentType, OrderStatus } from "@prisma/client";
import {
  LuArrowLeft,
  LuBike,
  LuCheck,
  LuCircleAlert,
  LuClock,
  LuReceipt,
  LuShoppingBag,
  LuUtensils,
} from "react-icons/lu";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getCustomerOrderById } from "@/features/orders/services/customer-orders.service";
import {
  getFulfillmentLabel,
  getOrderStatusLabel,
  getOrderStatusTone,
  getPaymentStatusLabel,
  getPaymentStatusTone,
} from "@/features/orders/utils/order-status.utils";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPHP } from "@/lib/currency";
import { cn } from "@/lib/utils";

const DELIVERY_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "PENDING", label: getOrderStatusLabel("PENDING") },
  { status: "ACCEPTED", label: getOrderStatusLabel("ACCEPTED") },
  { status: "PREPARING", label: getOrderStatusLabel("PREPARING") },
  { status: "READY", label: getOrderStatusLabel("READY") },
  { status: "OUT_FOR_DELIVERY", label: getOrderStatusLabel("OUT_FOR_DELIVERY") },
  { status: "COMPLETED", label: getOrderStatusLabel("COMPLETED") },
];

const STANDARD_STEPS: { status: OrderStatus; label: string }[] = [
  { status: "PENDING", label: getOrderStatusLabel("PENDING") },
  { status: "ACCEPTED", label: getOrderStatusLabel("ACCEPTED") },
  { status: "PREPARING", label: getOrderStatusLabel("PREPARING") },
  { status: "READY", label: getOrderStatusLabel("READY") },
  { status: "COMPLETED", label: getOrderStatusLabel("COMPLETED") },
];

function FulfillmentIcon({
  type,
  className,
}: {
  type: FulfillmentType;
  className?: string;
}) {
  if (type === "DELIVERY") {
    return <LuBike className={className} aria-hidden="true" />;
  }
  if (type === "PICKUP") {
    return <LuShoppingBag className={className} aria-hidden="true" />;
  }
  return <LuUtensils className={className} aria-hidden="true" />;
}

const manilaDateTimeFormatter = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

function formatPhTimestamp(date: Date) {
  return `${manilaDateTimeFormatter.format(date)} PHT`;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/customer/orders/[id]");
}

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.CUSTOMER_ORDERS_VIEW,
    `/customer/orders/${id}`,
    "/customer/orders/[id]",
  );
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    notFound();
  }

  const order = await getCustomerOrderById(userAccess.userId, orderId);

  if (!order) {
    notFound();
  }

  const fulfillmentLabel = getFulfillmentLabel(order.fulfillmentType);
  const isTerminalError =
    order.status === "CANCELLED" || order.status === "REJECTED";
  const steps =
    order.fulfillmentType === "DELIVERY" ? DELIVERY_STEPS : STANDARD_STEPS;
  const currentStepIndex = steps.findIndex((s) => s.status === order.status);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="space-y-4 border-b pb-5">
        <Link
          href="/customer/orders"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <LuArrowLeft className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Back to Orders
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <h1 className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground">
              Order {order.orderNumber}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <LuClock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatPhTimestamp(order.createdAt)}
              </span>
              <span aria-hidden="true">•</span>
              <Badge variant="secondary" className="gap-1 font-medium">
                <FulfillmentIcon
                  type={order.fulfillmentType}
                  className="h-3 w-3"
                />
                {fulfillmentLabel}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={getOrderStatusTone(order.status)}
              label={`Order: ${getOrderStatusLabel(order.status)}`}
            />
            <StatusBadge
              status={getPaymentStatusTone(order.paymentStatus)}
              label={`Payment: ${getPaymentStatusLabel(order.paymentStatus)}`}
            />
          </div>
        </div>
      </div>

      {/* Order Progress Tracker */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base font-semibold">
            Order Progress
          </CardTitle>
          <CardDescription className="text-xs">
            Live fulfillment stage from our kitchen to you.
          </CardDescription>
        </CardHeader>
        <CardContent className="py-6">
          {isTerminalError ? (
            <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              <LuCircleAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  This order was {order.status.toLowerCase()}.
                </p>
                <p className="text-xs opacity-90">
                  Check the status timeline below for any notes from our team.
                </p>
              </div>
            </div>
          ) : (
            <ol
              aria-label="Order progress"
              className="grid gap-4 sm:grid-cols-2 md:flex md:items-start md:justify-between md:gap-2"
            >
              {steps.map((step, index) => {
                const isCompleted =
                  currentStepIndex > index || order.status === "COMPLETED";
                const isActive =
                  currentStepIndex === index && order.status !== "COMPLETED";

                return (
                  <li
                    key={step.status}
                    className="relative flex flex-1 items-center gap-3 md:flex-col md:items-center md:gap-2 md:text-center"
                  >
                    {index < steps.length - 1 && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "hidden h-0.5 md:block md:absolute md:top-4 md:left-[calc(50%+1.25rem)] md:w-[calc(100%-2.5rem)]",
                          isCompleted ? "bg-primary" : "bg-border",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors",
                        isCompleted &&
                          "border-primary bg-primary text-primary-foreground",
                        isActive &&
                          "border-primary bg-primary/15 text-primary ring-4 ring-primary/15",
                        !isCompleted &&
                          !isActive &&
                          "border-border bg-muted text-muted-foreground",
                      )}
                    >
                      {isCompleted ? (
                        <LuCheck className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        isActive || isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Itemized Order Summary */}
        <Card className="lg:col-span-7">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuReceipt className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <CardTitle className="text-base font-semibold">Items</CardTitle>
                <CardDescription className="text-xs">
                  Snapshot of your ordered items
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="divide-y pt-2">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 py-3 text-sm"
              >
                <div className="space-y-0.5">
                  <p className="font-medium text-foreground">
                    <span className="font-mono tabular-nums text-primary">
                      {item.quantity}x
                    </span>{" "}
                    {item.productNameSnapshot}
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
                  {item.specialInstructions && (
                    <p className="text-xs font-medium text-foreground/80">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </div>
                <span className="shrink-0 font-mono tabular-nums text-foreground">
                  {formatPHP(Number(item.lineTotal))}
                </span>
              </div>
            ))}
            {order.notes && (
              <div className="py-3">
                <p className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    Order Note:{" "}
                  </span>
                  {order.notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pricing Breakdown & Status Timeline */}
        <div className="space-y-6 lg:col-span-5">
          <Card>
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FulfillmentIcon
                    type={order.fulfillmentType}
                    className="h-4 w-4"
                  />
                </span>
                <div>
                  <CardTitle className="text-base font-semibold">
                    Payment Summary
                  </CardTitle>
                  <CardDescription className="text-xs">
                    {fulfillmentLabel} • Payment:{" "}
                    {getPaymentStatusLabel(order.paymentStatus)}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-5 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.subtotal))}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Tax (VAT)</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.taxAmount))}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(Number(order.deliveryFee))}
                </span>
              </div>
              <div className="flex justify-between border-t pt-3 text-base font-bold text-foreground">
                <span>Total</span>
                <span className="font-mono tabular-nums text-primary">
                  {formatPHP(Number(order.totalAmount))}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LuClock className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <CardTitle className="text-base font-semibold">
                    Status Timeline
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Live progress from our kitchen
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="divide-y pt-2">
              {order.statusHistory.map((h) => (
                <div
                  key={h.id}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div>
                    <StatusBadge
                      status={getOrderStatusTone(h.toStatus)}
                      label={getOrderStatusLabel(h.toStatus)}
                    />
                    {h.reason && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {h.reason}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {formatPhTimestamp(h.createdAt)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
