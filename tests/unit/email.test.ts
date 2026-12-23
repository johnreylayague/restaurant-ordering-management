import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendMailMock, createTransportMock } = vi.hoisted(() => ({
  sendMailMock: vi.fn(),
  createTransportMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));

vi.mock("nodemailer", () => ({
  default: {
    createTransport: createTransportMock,
  },
}));

vi.mock("@/lib/env", () => ({
  serverEnv: {
    NODE_ENV: "test",
    DATABASE_URL: "mysql://user:pass@localhost:3306/test",
    BETTER_AUTH_SECRET: "test-secret-that-is-at-least-32-characters",
    BETTER_AUTH_URL: "http://localhost:3000",
    EMAIL_USER: "sender@gmail.com",
    EMAIL_APP_PASSWORD: "abcd efgh ijkl mnop",
    EMAIL_FROM: "Kusina Central <sender@gmail.com>",
  },
}));

import {
  resetEmailTransporterForTests,
  sendDeliveryStatusEmail,
  sendEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

describe("email service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetEmailTransporterForTests();
    createTransportMock.mockReturnValue({
      sendMail: sendMailMock,
    });
  });

  it("sends an email through Gmail SMTP and returns messageId", async () => {
    sendMailMock.mockResolvedValueOnce({ messageId: "msg-001" });

    const result = await sendEmail({
      to: "customer@example.com",
      subject: "Test Subject",
      html: "<p>Hello</p>",
      text: "Hello",
    });

    expect(result).toEqual({ messageId: "msg-001" });
    expect(createTransportMock).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: "sender@gmail.com",
        pass: "abcd efgh ijkl mnop",
      },
    });
    expect(sendMailMock).toHaveBeenCalledWith({
      from: "Kusina Central <sender@gmail.com>",
      to: "customer@example.com",
      subject: "Test Subject",
      html: "<p>Hello</p>",
      text: "Hello",
    });
  });

  it("rejects invalid recipient email addresses", async () => {
    await expect(
      sendEmail({
        to: "not-an-email",
        subject: "Test",
        html: "<p>Hello</p>",
        text: "Hello",
      }),
    ).rejects.toThrow();
    expect(sendMailMock).not.toHaveBeenCalled();
  });

  it("returns { ok: false } instead of throwing when sendDeliveryStatusEmail fails", async () => {
    sendMailMock.mockRejectedValueOnce(new Error("SMTP connection failed"));

    const result = await sendDeliveryStatusEmail({
      to: "customer@example.com",
      customerName: "Ana",
      orderNumber: "KC-2001",
      status: "OUT_FOR_DELIVERY",
    });

    expect(result).toEqual({ ok: false });
  });

  it("sends order confirmation email and returns { ok: true, messageId }", async () => {
    sendMailMock.mockResolvedValueOnce({ messageId: "msg-order-001" });

    const result = await sendOrderConfirmationEmail({
      to: "customer@example.com",
      customerName: "Ana",
      orderNumber: "KC-3001",
      fulfillmentType: "PICKUP",
      totalAmount: 450,
    });

    expect(result).toEqual({ ok: true, messageId: "msg-order-001" });
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Kusina Central <sender@gmail.com>",
        to: "customer@example.com",
        subject: "Order confirmed — #KC-3001",
      }),
    );
  });

  it("returns { ok: false } instead of throwing when sendOrderConfirmationEmail fails", async () => {
    sendMailMock.mockRejectedValueOnce(new Error("SMTP timeout"));

    const result = await sendOrderConfirmationEmail({
      to: "customer@example.com",
      customerName: "Ana",
      orderNumber: "KC-3002",
      fulfillmentType: "DELIVERY",
      totalAmount: 780.5,
    });

    expect(result).toEqual({ ok: false });
  });
});
