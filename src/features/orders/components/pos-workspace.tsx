"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuCircleCheck,
  LuMinus,
  LuPlus,
  LuPrinter,
  LuSearchX,
  LuTrash2,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { toast } from "sonner";
import { placePosOrderAction } from "@/features/orders/actions/order.actions";
import { OrderReceipt } from "@/features/orders/components/order-receipt";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPHP } from "@/lib/currency";

interface PosProduct {
  id: number;
  name: string;
  categoryName: string;
  basePrice: number;
}

interface OpenSessionOption {
  id: number;
  tableNumber: string;
  guestCount: number;
}

interface PosCartItem {
  productId: number;
  name: string;
  unitPrice: number;
  quantity: number;
}

interface CompletedPosOrder {
  orderNumber: string;
  createdAt: string;
  fulfillmentType: "PICKUP" | "DINE_IN" | "DELIVERY";
  items: {
    productId: number;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  discountAmount: number;
  subtotalAmount: number;
  totalAmount: number;
  cashTendered: number | null;
  changeDue: number;
  notes: string | null;
}

const FULFILLMENT_LABELS: Record<CompletedPosOrder["fulfillmentType"], string> =
  {
    PICKUP: "Walk-in / Pickup",
    DINE_IN: "Dine-in",
    DELIVERY: "Delivery",
  };

export function PosWorkspace({
  products,
  openSessions,
  hasActiveFilters = false,
  pagination,
}: {
  products: PosProduct[];
  openSessions: OpenSessionOption[];
  hasActiveFilters?: boolean;
  pagination?: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cart, setCart] = useState<PosCartItem[]>([]);
  const [fulfillmentType, setFulfillmentType] = useState<
    "PICKUP" | "DINE_IN" | "DELIVERY"
  >("PICKUP");
  const [diningSessionId, setDiningSessionId] = useState<string>(
    openSessions[0]?.id ? String(openSessions[0].id) : "",
  );
  const [deliveryAddressText, setDeliveryAddressText] = useState("");
  const [discountAmount, setDiscountAmount] = useState("0");
  const [cashTendered, setCashTendered] = useState("");
  const [notes, setNotes] = useState("");
  const [completedOrder, setCompletedOrder] =
    useState<CompletedPosOrder | null>(null);

  const subtotal = useMemo(
    () => cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    [cart],
  );

  function addCartItem(product: PosProduct) {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          unitPrice: product.basePrice,
          quantity: 1,
        },
      ];
    });
  }

  function updateCartItemQuantity(productId: number, delta: number) {
    setCart((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }

  function handleSubmitPosOrder(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error("Add items to the POS ticket first");
      return;
    }

    startTransition(async () => {
      try {
        const result = await placePosOrderAction({
          fulfillmentType,
          diningSessionId:
            fulfillmentType === "DINE_IN" && diningSessionId
              ? Number(diningSessionId)
              : null,
          deliveryAddressText:
            fulfillmentType === "DELIVERY" ? deliveryAddressText : null,
          discountAmount: Number(discountAmount) || 0,
          cashTendered: cashTendered ? Number(cashTendered) : null,
          notes: notes || null,
          items: cart.map((i) => ({
            productId: i.productId,
            addonIds: [],
            quantity: i.quantity,
          })),
        });
        const parsedDiscount = Number(discountAmount) || 0;
        const parsedCash = cashTendered ? Number(cashTendered) : null;
        const trimmedNotes = notes.trim() || null;
        const subtotalAmount = cart.reduce(
          (sum, i) => sum + i.unitPrice * i.quantity,
          0,
        );
        const createdAt = new Intl.DateTimeFormat("en-PH", {
          timeZone: "Asia/Manila",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        const snapshot: CompletedPosOrder = {
          orderNumber: result.orderNumber,
          createdAt,
          fulfillmentType,
          items: cart.map((i) => ({
            productId: i.productId,
            name: i.name,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            lineTotal: i.unitPrice * i.quantity,
          })),
          discountAmount: parsedDiscount,
          subtotalAmount,
          totalAmount: result.totalAmount,
          cashTendered: parsedCash,
          changeDue: result.changeDue,
          notes: trimmedNotes,
        };
        setCompletedOrder(snapshot);
        setCart([]);
        setCashTendered("");
        setDiscountAmount("0");
        setNotes("");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "POS order failed");
      }
    });
  }

  function handleReceiptDialogOpenChange(open: boolean) {
    if (!open) {
      setCompletedOrder(null);
    }
  }

  function handlePrintReceipt() {
    window.print();
  }

  function handleCloseReceiptDialog() {
    setCompletedOrder(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4 print:hidden">
        {products.length === 0 ? (
          <EmptyState
            icon={
              hasActiveFilters ? (
                <LuSearchX className="h-6 w-6" />
              ) : (
                <LuUtensilsCrossed className="h-6 w-6" />
              )
            }
            title={
              hasActiveFilters
                ? "No matching products"
                : "No available products"
            }
            description={
              hasActiveFilters
                ? "No POS products match your current search or category filter."
                : "Add or enable products in Menu & Catalog to start taking POS orders."
            }
            action={
              hasActiveFilters ? (
                <Link
                  href="/staff/pos"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
            <Card key={product.id} className="flex flex-col justify-between">
              <CardHeader className="pb-2">
                <CardDescription>{product.categoryName}</CardDescription>
                <CardTitle className="text-sm">{product.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between pt-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-primary">
                  {formatPHP(product.basePrice)}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => addCartItem(product)}
                >
                  <LuPlus className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                  Add
                </Button>
              </CardContent>
            </Card>
          ))}
          </div>
        )}
        {pagination}
      </div>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Current POS Ticket</CardTitle>
          <CardDescription>
            Server-side pricing &amp; optional instant cash settlement.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitPosOrder} className="space-y-4">
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Tap products on the left to add them to this ticket.
              </p>
            ) : (
              <ul className="space-y-2">
                {cart.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-2 border-b pb-2 text-sm"
                  >
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="font-mono text-xs tabular-nums text-muted-foreground">
                        {formatPHP(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => updateCartItemQuantity(item.productId, -1)}
                        aria-label={`Decrease ${item.name}`}
                      >
                        <LuMinus className="h-3 w-3" aria-hidden="true" />
                      </Button>
                      <span className="w-6 text-center font-mono text-xs">
                        {item.quantity}
                      </span>
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => updateCartItemQuantity(item.productId, 1)}
                        aria-label={`Increase ${item.name}`}
                      >
                        <LuPlus className="h-3 w-3" aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => updateCartItemQuantity(item.productId, -item.quantity)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-2 border-t pt-3">
              <div className="flex justify-between text-sm font-semibold">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">
                  {formatPHP(subtotal)}
                </span>
              </div>

              <div className="space-y-1">
                <Label htmlFor="pos-fulfillment">
                  Order Type <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Select
                  value={fulfillmentType}
                  onValueChange={(val) =>
                    val &&
                    setFulfillmentType(val as "PICKUP" | "DINE_IN" | "DELIVERY")
                  }
                >
                  <SelectTrigger id="pos-fulfillment" className="w-full">
                    <SelectValue placeholder="Order Type">
                      {FULFILLMENT_LABELS[fulfillmentType]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PICKUP">Walk-in / Pickup</SelectItem>
                    <SelectItem value="DINE_IN">Dine-in</SelectItem>
                    <SelectItem value="DELIVERY">Delivery</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {fulfillmentType === "DINE_IN" && (
                <div className="space-y-1">
                  <Label htmlFor="pos-session">
                    Open Table Session <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Select
                    value={diningSessionId}
                    onValueChange={(val) => setDiningSessionId(val ?? "")}
                  >
                    <SelectTrigger id="pos-session" className="w-full">
                      <SelectValue placeholder="Select open table session">
                        {(() => {
                          const s = openSessions.find(
                            (item) => String(item.id) === diningSessionId,
                          );
                          return s
                            ? `Table ${s.tableNumber} (${s.guestCount} guests)`
                            : "Select open table session";
                        })()}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {openSessions.length === 0 ? (
                        <SelectItem value="" disabled>
                          No open table sessions
                        </SelectItem>
                      ) : (
                        openSessions.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            Table {s.tableNumber} ({s.guestCount} guests)
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {fulfillmentType === "DELIVERY" && (
                <div className="space-y-1">
                  <Label htmlFor="pos-address">
                    Delivery Address <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="pos-address"
                    required
                    value={deliveryAddressText}
                    onChange={(e) => setDeliveryAddressText(e.target.value)}
                    placeholder="Street, Barangay, City"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="pos-discount">Discount (PHP)</Label>
                  <Input
                    id="pos-discount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="pos-cash">Cash Tendered</Label>
                  <Input
                    id="pos-cash"
                    type="number"
                    min="0"
                    step="0.01"
                    value={cashTendered}
                    onChange={(e) => setCashTendered(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="pos-notes">Notes</Label>
                <Input
                  id="pos-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional ticket note"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isPending || cart.length === 0}
              >
                {isPending ? "Submitting..." : "Submit POS Order"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(completedOrder)}
        onOpenChange={handleReceiptDialogOpenChange}
      >
        <DialogContent className="sm:max-w-[340px] print:static print:w-full print:max-w-none print:translate-x-0 print:translate-y-0 print:rounded-none print:border-0 print:bg-white print:p-0 print:shadow-none">
          {completedOrder && (
            <div className="space-y-3">
              <DialogHeader className="print:hidden">
                <div className="flex items-center gap-2 text-primary">
                  <LuCircleCheck className="h-5 w-5" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Order Confirmed
                  </span>
                </div>
                <DialogTitle className="sr-only">
                  Receipt {completedOrder.orderNumber}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Order receipt summary for {completedOrder.orderNumber}
                </DialogDescription>
              </DialogHeader>

              <OrderReceipt
                data={{
                  orderNumber: completedOrder.orderNumber,
                  createdAt: completedOrder.createdAt,
                  fulfillmentLabel:
                    FULFILLMENT_LABELS[completedOrder.fulfillmentType],
                  items: completedOrder.items.map((item) => ({
                    key: item.productId,
                    name: item.name,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                    lineTotal: item.lineTotal,
                  })),
                  subtotalAmount: completedOrder.subtotalAmount,
                  discountAmount: completedOrder.discountAmount,
                  totalAmount: completedOrder.totalAmount,
                  cashTendered: completedOrder.cashTendered,
                  changeDue: completedOrder.changeDue,
                  notes: completedOrder.notes,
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
                  Done / New Order
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
