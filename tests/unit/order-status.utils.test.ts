import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import {
  getOrderStatusLabel,
  getOrderStatusTone,
  getPaymentStatusLabel,
  getPaymentStatusTone,
  type StatusBadgeTone,
} from "@/features/orders/utils/order-status.utils";

const ORDER_STATUS_CASES: ReadonlyArray<[OrderStatus, string, StatusBadgeTone]> = [
  ["PENDING", "Waiting for Confirmation", "pending"],
  ["ACCEPTED", "Accepted", "pending"],
  ["PREPARING", "Preparing", "pending"],
  ["READY", "Ready", "active"],
  ["OUT_FOR_DELIVERY", "Out for Delivery", "active"],
  ["COMPLETED", "Completed", "success"],
  ["CANCELLED", "Cancelled", "danger"],
  ["REJECTED", "Declined", "danger"],
];

const PAYMENT_STATUS_CASES: ReadonlyArray<[PaymentStatus, string, StatusBadgeTone]> = [
  ["PENDING", "Pending", "warning"],
  ["PAID", "Paid", "success"],
  ["PARTIALLY_PAID", "Partially Paid", "warning"],
  ["FAILED", "Failed", "danger"],
  ["REFUNDED", "Refunded", "active"],
];

describe("order status utilities", () => {
  it.each(ORDER_STATUS_CASES)(
    "returns label %s -> %s",
    (status, expectedLabel) => {
      expect(getOrderStatusLabel(status)).toBe(expectedLabel);
    },
  );

  it.each(ORDER_STATUS_CASES)(
    "returns tone %s -> %s",
    (status, _expectedLabel, expectedTone) => {
      expect(getOrderStatusTone(status)).toBe(expectedTone);
    },
  );
});

describe("payment status utilities", () => {
  it.each(PAYMENT_STATUS_CASES)(
    "returns label %s -> %s",
    (status, expectedLabel) => {
      expect(getPaymentStatusLabel(status)).toBe(expectedLabel);
    },
  );

  it.each(PAYMENT_STATUS_CASES)(
    "returns tone %s -> %s",
    (status, _expectedLabel, expectedTone) => {
      expect(getPaymentStatusTone(status)).toBe(expectedTone);
    },
  );
});
