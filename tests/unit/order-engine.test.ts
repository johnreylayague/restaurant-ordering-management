import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { calculateOrderPricing } from "@/features/orders/services/order-pricing.service";
import {
  validateOrderStatusTransition,
  canTransitionOrderStatus,
} from "@/features/orders/services/order-state-machine.service";
import { PlaceholderOnlinePaymentProvider } from "@/features/payments/providers/placeholder-payment.provider";

describe("Server-side PHP order pricing engine", () => {
  it("computes VAT-inclusive 12% Philippine pricing with delivery fee", () => {
    const result = calculateOrderPricing({
      lines: [
        { unitPrice: 250, addonTotalPerUnit: 30, quantity: 2 }, // 560
      ],
      deliveryFee: 50,
      taxRatePercent: 12,
      taxInclusive: true,
    });

    expect(result.subtotal).toBe(560);
    expect(result.taxAmount).toBe(60); // 560 - 560/1.12 = 60
    expect(result.deliveryFee).toBe(50);
    expect(result.totalAmount).toBe(610);
  });

  it("computes VAT-exclusive pricing with capped discount", () => {
    const result = calculateOrderPricing({
      lines: [{ unitPrice: 100, addonTotalPerUnit: 0, quantity: 2 }],
      discountAmount: 50,
      deliveryFee: 0,
      taxRatePercent: 12,
      taxInclusive: false,
    });

    expect(result.subtotal).toBe(200);
    expect(result.discountAmount).toBe(50);
    expect(result.taxAmount).toBe(18); // 12% of 150
    expect(result.totalAmount).toBe(168);
  });

  it("rejects empty orders and negative prices", () => {
    expect(() =>
      calculateOrderPricing({
        lines: [],
        taxRatePercent: 12,
        taxInclusive: true,
      }),
    ).toThrow();

    expect(() =>
      calculateOrderPricing({
        lines: [{ unitPrice: -10, addonTotalPerUnit: 0, quantity: 1 }],
        taxRatePercent: 12,
        taxInclusive: true,
      }),
    ).toThrow();
  });
});

describe("Order status state machine", () => {
  it("allows valid forward workflow transitions", () => {
    expect(canTransitionOrderStatus("PENDING", "ACCEPTED")).toBe(true);
    expect(canTransitionOrderStatus("ACCEPTED", "PREPARING")).toBe(true);
    expect(canTransitionOrderStatus("PREPARING", "READY")).toBe(true);
    expect(canTransitionOrderStatus("READY", "COMPLETED")).toBe(true);
  });

  it("blocks invalid backward or terminal transitions", () => {
    expect(canTransitionOrderStatus("COMPLETED", "PENDING")).toBe(false);
    expect(() => validateOrderStatusTransition("REJECTED", "ACCEPTED")).toThrow(
      /INVALID_TRANSITION/,
    );
  });
});

describe("Placeholder Online Payment Provider", () => {
  it("creates sandbox intent and verifies valid PLH references server-side", async () => {
    const provider = new PlaceholderOnlinePaymentProvider();
    const intent = await provider.createPaymentIntent({
      orderId: "ord_123",
      amount: 610,
      currency: "PHP",
      idempotencyKey: "idem_123",
    });

    expect(intent.provider).toBe("ONLINE_PLACEHOLDER");
    expect(intent.providerReference).toMatch(/^PLH-/);

    const verified = await provider.verifyPayment(intent.providerReference);
    expect(verified.verified).toBe(true);
    expect(verified.status).toBe("PAID");

    const invalid = await provider.verifyPayment("TAMPERED-REF");
    expect(invalid.verified).toBe(false);
    expect(invalid.status).toBe("FAILED");
  });
});
