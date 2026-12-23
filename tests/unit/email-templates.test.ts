import { describe, expect, it } from "vitest";
import {
  buildAccountActivationEmail,
  buildDeliveryStatusEmail,
  buildOrderConfirmationEmail,
  buildPasswordResetEmail,
} from "@/lib/email-templates";

describe("email-templates", () => {
  it("builds account activation email with escaped name and activation link", () => {
    const result = buildAccountActivationEmail({
      name: 'Juan <script>alert("x")</script>',
      url: "https://example.com/api/auth/verify-email?token=abc123",
    });

    expect(result.subject).toBe("Activate your Kusina Central account");
    expect(result.html).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;");
    expect(result.html).not.toContain("<script>");
    expect(result.html).toContain(
      "https://example.com/api/auth/verify-email?token=abc123",
    );
    expect(result.text).toContain(
      "https://example.com/api/auth/verify-email?token=abc123",
    );
  });

  it("builds password reset email with fallback greeting when name is empty", () => {
    const result = buildPasswordResetEmail({
      name: "   ",
      url: "https://example.com/reset-password?token=xyz",
    });

    expect(result.subject).toBe("Reset your Kusina Central password");
    expect(result.html).toContain("Hi there,");
    expect(result.html).toContain("https://example.com/reset-password?token=xyz");
    expect(result.text).toContain("Hi there,");
  });

  it("builds delivery status emails for all supported statuses", () => {
    const statuses = [
      "CONFIRMED",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "FAILED",
      "CANCELLED",
    ] as const;

    for (const status of statuses) {
      const result = buildDeliveryStatusEmail({
        customerName: "Maria",
        orderNumber: "KC-1042",
        status,
        estimatedTime: "30-40 mins",
        deliveryAddress: "123 Mabini St, Manila",
        trackingUrl: "https://example.com/orders/KC-1042",
        notes: "Leave at gate",
      });

      expect(result.subject).toContain("KC-1042");
      expect(result.html).toContain("Maria");
      expect(result.html).toContain("123 Mabini St, Manila");
      expect(result.html).toContain("https://example.com/orders/KC-1042");
      expect(result.text).toContain("Order Number: #KC-1042");
      expect(result.text).toContain("Leave at gate");
    }
  });

  it("builds order confirmation email with escaped fields, PHP total, and optional details", () => {
    const result = buildOrderConfirmationEmail({
      customerName: 'Maria <script>alert("xss")</script>',
      orderNumber: "KC-2045",
      fulfillmentType: "DELIVERY",
      totalAmount: 1234.5,
      deliveryAddress: '123 Mabini St <b>Manila</b>',
      notes: "No utensils & ring doorbell",
      trackingUrl: "https://example.com/orders/KC-2045",
    });

    expect(result.subject).toBe("Order confirmed — #KC-2045");
    expect(result.html).toContain("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;");
    expect(result.html).not.toContain("<script>");
    expect(result.html).toContain("123 Mabini St &lt;b&gt;Manila&lt;/b&gt;");
    expect(result.html).toContain("No utensils &amp; ring doorbell");
    expect(result.html).toContain("Delivery");
    expect(result.html).toContain("₱1234.50");
    expect(result.html).toContain("View Order Status");
    expect(result.html).toContain("https://example.com/orders/KC-2045");
    expect(result.text).toContain("Order Number: #KC-2045");
    expect(result.text).toContain("Fulfillment: Delivery");
    expect(result.text).toContain("Total: ₱1234.50");
    expect(result.text).toContain("Delivery Address: 123 Mabini St <b>Manila</b>");
    expect(result.text).toContain("Notes: No utensils & ring doorbell");
    expect(result.text).toContain("View order status: https://example.com/orders/KC-2045");
  });

  it("maps all fulfillment labels and uses fallback greeting when optional fields are omitted", () => {
    const pickup = buildOrderConfirmationEmail({
      customerName: "   ",
      orderNumber: "KC-2046",
      fulfillmentType: "PICKUP",
      totalAmount: 99,
    });
    const dineIn = buildOrderConfirmationEmail({
      orderNumber: "KC-2047",
      fulfillmentType: "DINE_IN",
      totalAmount: 250.25,
    });

    expect(pickup.html).toContain("Hi Valued Customer,");
    expect(pickup.html).toContain("Pickup");
    expect(pickup.html).toContain("₱99.00");
    expect(pickup.html).not.toContain("Delivery Address");
    expect(pickup.html).not.toContain("Notes");
    expect(pickup.html).not.toContain("View Order Status");
    expect(pickup.text).toContain("Fulfillment: Pickup");
    expect(pickup.text).not.toContain("View order status:");

    expect(dineIn.html).toContain("Hi Valued Customer,");
    expect(dineIn.html).toContain("Dine-in");
    expect(dineIn.html).toContain("₱250.25");
    expect(dineIn.text).toContain("Fulfillment: Dine-in");
  });

  it("sanitizes unsafe trackingUrl protocols in order confirmation email HTML", () => {
    const result = buildOrderConfirmationEmail({
      customerName: "Pedro",
      orderNumber: "KC-2048",
      fulfillmentType: "PICKUP",
      totalAmount: 150,
      trackingUrl: "javascript:alert(1)",
    });

    expect(result.html).not.toContain("javascript:");
    expect(result.html).not.toContain("View Order Status");
  });
});
