import type {
  FulfillmentType,
  OrderStatus,
  PaymentStatus,
} from "@prisma/client";

export type StatusBadgeTone = "success" | "warning" | "danger" | "active" | "pending";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Waiting for Confirmation",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  OUT_FOR_DELIVERY: "Out for Delivery",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  REJECTED: "Declined",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  PARTIALLY_PAID: "Partially Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};

export const FULFILLMENT_TYPE_LABELS: Record<FulfillmentType, string> = {
  DINE_IN: "Dine-in",
  PICKUP: "Pickup",
  DELIVERY: "Delivery",
};

export function getFulfillmentLabel(type: string): string {
  return FULFILLMENT_TYPE_LABELS[type as FulfillmentType] ?? type;
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status];
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  return PAYMENT_STATUS_LABELS[status];
}

export function getOrderStatusTone(status: OrderStatus): StatusBadgeTone {
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED" || status === "REJECTED") return "danger";
  if (status === "READY" || status === "OUT_FOR_DELIVERY") return "active";
  return "pending";
}

export function getPaymentStatusTone(status: PaymentStatus): StatusBadgeTone {
  if (status === "PAID") return "success";
  if (status === "FAILED") return "danger";
  if (status === "REFUNDED") return "active";
  return "warning";
}
