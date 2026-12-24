"use client";

import { formatPHP } from "@/lib/currency";

export interface OrderReceiptData {
  orderNumber: string;
  createdAt: string;
  fulfillmentLabel: string;
  items: {
    key: string | number;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  subtotalAmount: number;
  discountAmount: number;
  taxAmount?: number;
  deliveryFee?: number;
  totalAmount: number;
  cashTendered?: number | null;
  changeDue?: number | null;
  notes?: string | null;
}

export function OrderReceipt({ data }: { data: OrderReceiptData }) {
  return (
    <div
      data-pos-receipt
      className="rounded-md border bg-background p-4 font-mono text-xs text-foreground print:w-full print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black"
    >
      {/* Header */}
      <div className="space-y-0.5 text-center">
        <p className="text-base font-bold tracking-tight">Kusina Central</p>
        <p className="text-[11px] text-muted-foreground print:text-black">
          {data.fulfillmentLabel}
        </p>
      </div>

      <div className="mt-3 space-y-0.5">
        <p className="font-bold">Receipt No.: {data.orderNumber}</p>
        <p>{data.createdAt}</p>
      </div>

      <hr className="my-2 border-dashed border-foreground/40 print:border-black" />

      {/* Items */}
      <ul className="space-y-2">
        {data.items.map((item) => (
          <li key={item.key}>
            <p className="truncate font-medium">{item.name}</p>
            <div className="flex justify-between gap-2 tabular-nums">
              <span>
                {item.quantity}x {formatPHP(item.unitPrice)}
              </span>
              <span>{formatPHP(item.lineTotal)}</span>
            </div>
          </li>
        ))}
      </ul>

      <hr className="my-2 border-dashed border-foreground/40 print:border-black" />

      {/* Totals */}
      <div className="space-y-1 tabular-nums">
        <p>Items count: {data.items.length}</p>

        {data.discountAmount > 0 && (
          <div className="flex justify-between pt-1">
            <span>Discount:</span>
            <span>-{formatPHP(data.discountAmount)}</span>
          </div>
        )}

        {data.deliveryFee !== undefined && data.deliveryFee > 0 && (
          <div className="flex justify-between">
            <span>Delivery Fee:</span>
            <span>{formatPHP(data.deliveryFee)}</span>
          </div>
        )}

        <div className="flex justify-between">
          <span>Subtotal:</span>
          <span>{formatPHP(data.subtotalAmount)}</span>
        </div>

        {data.taxAmount !== undefined && (
          <div className="flex justify-between">
            <span>Tax (VAT):</span>
            <span>{formatPHP(data.taxAmount)}</span>
          </div>
        )}

        <div className="flex justify-between pt-1 text-sm font-bold">
          <span>TOTAL:</span>
          <span>{formatPHP(data.totalAmount)}</span>
        </div>

        {data.cashTendered !== null &&
          data.cashTendered !== undefined &&
          data.cashTendered > 0 && (
            <>
              <div className="flex justify-between">
                <span>Cash:</span>
                <span>{formatPHP(data.cashTendered)}</span>
              </div>
              <div className="flex justify-between">
                <span>Paid amount:</span>
                <span>{formatPHP(data.cashTendered)}</span>
              </div>
            </>
          )}

        {data.changeDue !== null && data.changeDue !== undefined && (
          <div className="flex justify-between font-semibold">
            <span>Change:</span>
            <span>{formatPHP(data.changeDue)}</span>
          </div>
        )}
      </div>

      {/* Notes */}
      {data.notes && (
        <>
          <hr className="my-2 border-dashed border-foreground/40 print:border-black" />
          <p className="text-[11px]">
            <span className="font-semibold">Notes: </span>
            {data.notes}
          </p>
        </>
      )}
    </div>
  );
}
