export interface PricingLineInput {
  unitPrice: number;
  addonTotalPerUnit: number;
  quantity: number;
}

export interface OrderPricingInput {
  lines: PricingLineInput[];
  discountAmount?: number;
  deliveryFee?: number;
  taxRatePercent: number;
  taxInclusive: boolean;
}

export interface OrderPricingResult {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  deliveryFee: number;
  totalAmount: number;
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Server-side authoritative pricing calculation in PHP.
 * Never trust client-provided totals.
 */
export function calculateOrderPricing(
  input: OrderPricingInput,
): OrderPricingResult {
  if (input.lines.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  let rawSubtotal = 0;
  for (const line of input.lines) {
    if (line.quantity < 1 || !Number.isInteger(line.quantity)) {
      throw new Error("Item quantity must be a positive integer.");
    }
    if (line.unitPrice < 0 || line.addonTotalPerUnit < 0) {
      throw new Error("Item prices cannot be negative.");
    }
    rawSubtotal += (line.unitPrice + line.addonTotalPerUnit) * line.quantity;
  }

  const subtotal = roundMoney(rawSubtotal);
  const discountAmount = roundMoney(
    Math.min(Math.max(input.discountAmount ?? 0, 0), subtotal),
  );
  const taxableBase = roundMoney(subtotal - discountAmount);
  const deliveryFee = roundMoney(Math.max(input.deliveryFee ?? 0, 0));

  const rate = Math.max(input.taxRatePercent, 0) / 100;
  let taxAmount = 0;
  let totalAmount = 0;

  if (input.taxInclusive) {
    // Philippine VAT-inclusive: tax is already inside taxableBase
    taxAmount = rate > 0 ? roundMoney(taxableBase - taxableBase / (1 + rate)) : 0;
    totalAmount = roundMoney(taxableBase + deliveryFee);
  } else {
    taxAmount = roundMoney(taxableBase * rate);
    totalAmount = roundMoney(taxableBase + taxAmount + deliveryFee);
  }

  return {
    subtotal,
    discountAmount,
    taxAmount,
    deliveryFee,
    totalAmount,
  };
}
