import { describe, expect, it } from "vitest";
import {
  buildAccountActivationEmail,
  buildDeliveryStatusEmail,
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
});
