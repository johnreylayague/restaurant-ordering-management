"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  issueRefund,
  recordCashPayment,
} from "@/features/payments/services/payment.service";

const cashPaymentSchema = z.object({
  orderId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
});

const refundSchema = z.object({
  paymentId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive(),
  reason: z.string().trim().min(3, "Reason is required").max(300),
});

export async function recordCashPaymentAction(
  input: z.infer<typeof cashPaymentSchema>,
) {
  const userAccess = await requirePermission(PERMISSIONS.PAYMENTS_MANAGE);
  const parsed = cashPaymentSchema.parse(input);
  const result = await recordCashPayment({
    orderId: parsed.orderId,
    amount: parsed.amount,
    recordedByUserId: userAccess.userId,
  });
  revalidatePath("/staff/orders");
  revalidatePath("/staff/pos");
  return { changeDue: result.changeDue };
}

export async function issueRefundAction(input: z.infer<typeof refundSchema>) {
  const userAccess = await requirePermission(PERMISSIONS.PAYMENTS_REFUND);
  const parsed = refundSchema.parse(input);
  const refund = await issueRefund({
    paymentId: parsed.paymentId,
    amount: parsed.amount,
    reason: parsed.reason,
    processedByUserId: userAccess.userId,
  });
  revalidatePath("/staff/orders");
  return { refundId: refund.id };
}
