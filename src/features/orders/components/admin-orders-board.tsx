"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuClipboardList, LuEye, LuPrinter, LuSearchX } from "react-icons/lu";
import { toast } from "sonner";
import { transitionOrderStatusAction } from "@/features/orders/actions/order-lifecycle.actions";
import { OrderReceipt } from "@/features/orders/components/order-receipt";
import { getFulfillmentLabel } from "@/features/orders/utils/order-status.utils";
import {
  issueRefundAction,
  recordCashPaymentAction,
} from "@/features/payments/actions/payment.actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatPHP } from "@/lib/currency";

export interface AdminOrderItemDetail {
  id: number;
  quantity: number;
  productName: string;
  variantName: string | null;
  addons: string[];
  specialInstructions: string | null;
  lineTotal: number;
}

export interface AdminOrderRow {
  id: number;
  orderNumber: string;
  source: string;
  fulfillmentType: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
  itemCount: number;
  paidPaymentId: number | null;
  createdAt: string;
  customerName: string | null;
  tableNumber: string | null;
  deliveryAddress: string | null;
  notes: string | null;
  items: AdminOrderItemDetail[];
}

export function AdminOrdersBoard({
  orders,
  hasActiveFilters = false,
  clearHref = "/staff/orders",
}: {
  orders: AdminOrderRow[];
  hasActiveFilters?: boolean;
  clearHref?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderRow | null>(
    null,
  );
  const [receiptOrder, setReceiptOrder] = useState<AdminOrderRow | null>(null);

  function handleDetailsDialogOpenChange(open: boolean) {
    if (!open) {
      setSelectedOrder(null);
    }
  }

  function handleOpenReceiptDialog() {
    if (selectedOrder) {
      setReceiptOrder(selectedOrder);
    }
  }

  function handleReceiptDialogOpenChange(open: boolean) {
    if (!open) {
      setReceiptOrder(null);
    }
  }

  function handlePrintReceipt() {
    window.print();
  }

  function handleCloseReceiptDialog() {
    setReceiptOrder(null);
  }

  function transitionOrderStatus(
    orderId: number,
    toStatus:
      | "ACCEPTED"
      | "PREPARING"
      | "READY"
      | "OUT_FOR_DELIVERY"
      | "COMPLETED"
      | "CANCELLED"
      | "REJECTED",
  ) {
    startTransition(async () => {
      try {
        await transitionOrderStatusAction({ orderId, toStatus });
        toast.success(`Order moved to ${toStatus}`);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Status update failed");
      }
    });
  }

  function markOrderPaid(orderId: number, totalAmount: number) {
    startTransition(async () => {
      try {
        await recordCashPaymentAction({ orderId, amount: totalAmount });
        toast.success("Cash payment recorded");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Payment failed");
      }
    });
  }

  function refundPayment(paymentId: number, amount: number) {
    startTransition(async () => {
      try {
        await issueRefundAction({
          paymentId,
          amount,
          reason: "Admin order refund",
        });
        toast.success("Refund issued");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Refund failed");
      }
    });
  }

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order #</TableHead>
            <TableHead>Channel / Guest</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="p-4">
                <EmptyState
                  className="border-0 bg-transparent py-8"
                  icon={
                    hasActiveFilters ? (
                      <LuSearchX className="h-6 w-6" />
                    ) : (
                      <LuClipboardList className="h-6 w-6" />
                    )
                  }
                  title={
                    hasActiveFilters ? "No matching orders" : "No orders yet"
                  }
                  description={
                    hasActiveFilters
                      ? "No orders match your current search or filter criteria."
                      : "New customer and POS orders will appear here automatically."
                  }
                  action={
                    hasActiveFilters ? (
                      <Link
                        href={clearHref}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Clear filters
                      </Link>
                    ) : undefined
                  }
                />
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs font-medium">
                {order.orderNumber}
              </TableCell>
              <TableCell className="text-xs">
                <p className="font-medium text-foreground">
                  {order.source} • {getFulfillmentLabel(order.fulfillmentType)}
                  {order.tableNumber ? ` (Table ${order.tableNumber})` : ""}
                </p>
                {order.customerName && (
                  <p className="text-muted-foreground">{order.customerName}</p>
                )}
              </TableCell>
              <TableCell className="max-w-55 text-xs">
                <p className="truncate font-medium text-foreground">
                  {order.items
                    .map((i) => `${i.quantity}x ${i.productName}`)
                    .join(", ")}
                </p>
                <p className="text-muted-foreground">
                  {order.itemCount} line(s)
                </p>
              </TableCell>
              <TableCell className="font-mono tabular-nums">
                {formatPHP(order.totalAmount)}
              </TableCell>
              <TableCell>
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
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={order.paymentStatus === "PAID" ? "success" : "warning"}
                  label={order.paymentStatus}
                />
              </TableCell>
              <TableCell className="text-right">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <LuEye className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                    Details
                  </Button>
                  {order.status === "PENDING" && (
                    <>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "ACCEPTED")}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "REJECTED")}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {order.status === "ACCEPTED" && (
                    <>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "PREPARING")}
                      >
                        Start Prep
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {order.status === "PREPARING" && (
                    <>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "READY")}
                      >
                        Mark Ready
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {order.status === "READY" && (
                    <>
                      {order.fulfillmentType === "DELIVERY" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() =>
                            transitionOrderStatus(order.id, "OUT_FOR_DELIVERY")
                          }
                        >
                          Out for Delivery
                        </Button>
                      )}
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "COMPLETED")}
                      >
                        Complete
                      </Button>
                    </>
                  )}
                  {order.status === "OUT_FOR_DELIVERY" && (
                    <>
                      <Button
                        size="sm"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "COMPLETED")}
                      >
                        Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={isPending}
                        onClick={() => transitionOrderStatus(order.id, "CANCELLED")}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {order.paymentStatus !== "PAID" &&
                    order.paymentStatus !== "REFUNDED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => markOrderPaid(order.id, order.totalAmount)}
                      >
                        Mark Cash Paid
                      </Button>
                    )}
                  {order.paymentStatus === "PAID" && order.paidPaymentId && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() =>
                        refundPayment(order.paidPaymentId!, order.totalAmount)
                      }
                    >
                      Refund
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <Dialog
        open={selectedOrder !== null}
        onOpenChange={handleDetailsDialogOpenChange}
      >
        <DialogContent className="max-w-lg">
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">
                  Order {selectedOrder.orderNumber}
                </DialogTitle>
                <DialogDescription>
                  {selectedOrder.source} • {getFulfillmentLabel(selectedOrder.fulfillmentType)}
                  {selectedOrder.tableNumber
                    ? ` • Table ${selectedOrder.tableNumber}`
                    : ""}{" "}
                  • {selectedOrder.createdAt}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/30 p-3 text-xs">
                  <div>
                    <p className="text-muted-foreground">Customer</p>
                    <p className="font-medium">
                      {selectedOrder.customerName ?? "Walk-in / Guest"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status / Payment</p>
                    <p className="font-medium">
                      {selectedOrder.status} • {selectedOrder.paymentStatus}
                    </p>
                  </div>
                  {selectedOrder.deliveryAddress && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Delivery Address</p>
                      <p className="font-medium">
                        {selectedOrder.deliveryAddress}
                      </p>
                    </div>
                  )}
                  {selectedOrder.notes && (
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Order Notes</p>
                      <p className="font-medium">{selectedOrder.notes}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="font-semibold">Ordered Items</p>
                  <ul className="space-y-2">
                    {selectedOrder.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start justify-between border-b pb-2"
                      >
                        <div>
                          <p className="font-medium">
                            {item.quantity}x {item.productName}
                            {item.variantName ? ` (${item.variantName})` : ""}
                          </p>
                          {item.addons.length > 0 && (
                            <p className="text-xs text-muted-foreground">
                              Add-ons: {item.addons.join(", ")}
                            </p>
                          )}
                          {item.specialInstructions && (
                            <p className="text-xs text-muted-foreground">
                              Note: {item.specialInstructions}
                            </p>
                          )}
                        </div>
                        <span className="font-mono tabular-nums">
                          {formatPHP(item.lineTotal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1 border-t pt-2 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatPHP(selectedOrder.subtotal)}
                    </span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Discount</span>
                      <span className="font-mono tabular-nums">
                        -{formatPHP(selectedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  {selectedOrder.deliveryFee > 0 && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>Delivery Fee</span>
                      <span className="font-mono tabular-nums">
                        {formatPHP(selectedOrder.deliveryFee)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 text-sm font-semibold text-foreground">
                    <span>Total</span>
                    <span className="font-mono tabular-nums">
                      {formatPHP(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleOpenReceiptDialog}
                >
                  <LuPrinter className="mr-2 h-4 w-4" aria-hidden="true" />
                  Reprint Receipt
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Receipt dialog */}
      <Dialog
        open={receiptOrder !== null}
        onOpenChange={handleReceiptDialogOpenChange}
      >
        <DialogContent className="sm:max-w-[340px] print:static print:w-full print:max-w-none print:translate-x-0 print:translate-y-0 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
          {receiptOrder && (
            <div className="space-y-3">
              <DialogHeader className="print:hidden">
                <DialogTitle className="font-mono">
                  Receipt {receiptOrder.orderNumber}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Order receipt summary for {receiptOrder.orderNumber}
                </DialogDescription>
              </DialogHeader>

              <OrderReceipt
                data={{
                  orderNumber: receiptOrder.orderNumber,
                  createdAt: receiptOrder.createdAt,
                  fulfillmentLabel: receiptOrder.tableNumber
                    ? `${getFulfillmentLabel(receiptOrder.fulfillmentType)} • Table ${receiptOrder.tableNumber}`
                    : getFulfillmentLabel(receiptOrder.fulfillmentType),
                  items: receiptOrder.items.map((item) => ({
                    key: item.id,
                    name: item.variantName
                      ? `${item.productName} (${item.variantName})`
                      : item.productName,
                    quantity: item.quantity,
                    unitPrice:
                      item.quantity > 0
                        ? item.lineTotal / item.quantity
                        : item.lineTotal,
                    lineTotal: item.lineTotal,
                  })),
                  subtotalAmount: receiptOrder.subtotal,
                  discountAmount: receiptOrder.discountAmount,
                  taxAmount: receiptOrder.taxAmount,
                  deliveryFee: receiptOrder.deliveryFee,
                  totalAmount: receiptOrder.totalAmount,
                  notes: receiptOrder.notes,
                }}
              />

              <DialogFooter className="print:hidden">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePrintReceipt}
                >
                  <LuPrinter className="mr-2 h-4 w-4" aria-hidden="true" />
                  Print Receipt
                </Button>
                <Button type="button" onClick={handleCloseReceiptDialog}>
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
