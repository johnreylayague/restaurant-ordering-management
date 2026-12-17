import "server-only";
import { prisma } from "@/lib/prisma";
import { onlinePaymentProvider } from "@/features/payments/providers/placeholder-payment.provider";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";

export async function recordCashPayment(params: {
  orderId: number;
  amount: number;
  recordedByUserId: string;
}) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: params.orderId } });
    if (!order) throw new Error("Order not found.");

    const orderTotal = Number(order.totalAmount);
    if (params.amount < orderTotal) {
      throw new Error("Cash payment amount is less than order total.");
    }

    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        method: "CASH",
        status: "PAID",
        amount: orderTotal,
        paidAt: new Date(),
        recordedByUserId: params.recordedByUserId,
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "PAID" },
    });

    return { payment, changeDue: Math.round((params.amount - orderTotal) * 100) / 100 };
  });

  await recordAuditLog({
    actorId: params.recordedByUserId,
    action: "CASH_PAYMENT_RECORDED",
    entityType: "Payment",
    entityId: String(result.payment.id),
    metadata: { orderId: params.orderId, amount: params.amount },
  });

  return result;
}

export async function initiateAndVerifyPlaceholderOnlinePayment(params: {
  orderId: number;
  idempotencyKey: string;
  actorUserId?: string | null;
}) {
  return prisma.$transaction(async (tx) => {
    const existingTx = await tx.paymentTransaction.findUnique({
      where: { idempotencyKey: params.idempotencyKey },
      include: { payment: true },
    });
    if (existingTx) {
      return existingTx.payment;
    }

    const order = await tx.order.findUnique({ where: { id: params.orderId } });
    if (!order) throw new Error("Order not found.");

    const amount = Number(order.totalAmount);
    const intent = await onlinePaymentProvider.createPaymentIntent({
      orderId: String(order.id),
      amount,
      currency: "PHP",
      idempotencyKey: params.idempotencyKey,
    });

    const verification = await onlinePaymentProvider.verifyPayment(
      intent.providerReference,
    );

    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        method: "ONLINE_PLACEHOLDER",
        status: verification.verified ? "PAID" : "FAILED",
        amount,
        paidAt: verification.verified ? new Date() : null,
        recordedByUserId: params.actorUserId ?? null,
        transactions: {
          create: {
            provider: intent.provider,
            providerReference: intent.providerReference,
            idempotencyKey: params.idempotencyKey,
            status: verification.status,
            amount,
            rawPayload: verification.rawPayload as object,
            verifiedAt: verification.verified ? new Date() : null,
          },
        },
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: verification.verified ? "PAID" : "FAILED",
      },
    });

    return payment;
  });
}

export async function issueRefund(params: {
  paymentId: number;
  amount: number;
  reason: string;
  processedByUserId: string;
}) {
  const refund = await prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: params.paymentId },
    });
    if (!payment || payment.status !== "PAID") {
      throw new Error("Only PAID payments can be refunded.");
    }
    if (params.amount <= 0 || params.amount > Number(payment.amount)) {
      throw new Error("Invalid refund amount.");
    }

    const created = await tx.refund.create({
      data: {
        paymentId: payment.id,
        amount: params.amount,
        reason: params.reason,
        processedByUserId: params.processedByUserId,
      },
    });

    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "REFUNDED" },
    });

    await tx.order.update({
      where: { id: payment.orderId },
      data: { paymentStatus: "REFUNDED" },
    });

    return created;
  });

  await recordAuditLog({
    actorId: params.processedByUserId,
    action: "PAYMENT_REFUNDED",
    entityType: "Refund",
    entityId: String(refund.id),
    metadata: {
      paymentId: params.paymentId,
      amount: params.amount,
      reason: params.reason,
    },
  });

  return refund;
}
