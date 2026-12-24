"use server";

import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import { recordAuditLog } from "@/features/authentication/services/audit-log.service";
import { clearCustomerCart } from "@/features/cart/services/cart.service";
import { createOrder } from "@/features/orders/services/order.service";
import {
  initiateAndVerifyPlaceholderOnlinePayment,
  recordCashPayment,
} from "@/features/payments/services/payment.service";
import {
  customerCheckoutSchema,
  posOrderSchema,
  type CustomerCheckoutInput,
  type PosOrderInput,
} from "@/features/orders/schemas/order.schema";

export async function placeCustomerOrderAction(input: CustomerCheckoutInput) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_ACCESS);

  const parsed = customerCheckoutSchema.parse(input);

  const profile = await prisma.customerProfile.upsert({
    where: { userId: userAccess.userId },
    update: {},
    create: { userId: userAccess.userId, fullName: userAccess.name },
  });

  let deliveryAddressSnapshot: Record<string, unknown> | null = null;
  if (parsed.fulfillmentType === "DELIVERY") {
    if (parsed.addressId) {
      const addr = await prisma.address.findFirst({
        where: { id: parsed.addressId, customerProfileId: profile.id },
      });
      if (!addr) {
        throw new Error("Selected delivery address was not found.");
      }
      deliveryAddressSnapshot = {
        label: addr.label,
        recipientName: userAccess.name,
        street: addr.street,
        barangay: addr.barangay,
        city: addr.city,
        province: addr.province,
        postalCode: addr.postalCode,
        deliveryNotes: addr.deliveryNotes,
      };
    } else if (parsed.deliveryAddressText && parsed.deliveryAddressText.length >= 5) {
      deliveryAddressSnapshot = {
        recipientName: userAccess.name,
        streetAddress: parsed.deliveryAddressText,
      };
    } else {
      throw new Error("Please select or enter a delivery address.");
    }
  }

  try {
    const order = await createOrder({
      source: "WEBSITE",
      fulfillmentType: parsed.fulfillmentType,
      customerProfileId: profile.id,
      createdByUserId: userAccess.userId,
      diningSessionId: parsed.diningSessionId ?? null,
      notes: parsed.notes ?? null,
      deliveryAddressSnapshot,
      items: parsed.items,
    });

    if (parsed.paymentMethod === "ONLINE_PLACEHOLDER") {
      await initiateAndVerifyPlaceholderOnlinePayment({
        orderId: order.id,
        idempotencyKey: `web-${order.id}-${randomUUID()}`,
        actorUserId: userAccess.userId,
      });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
    const trackingUrl = appUrl ? `${appUrl}/customer/orders/${order.id}` : undefined;
    const deliveryAddressText =
      deliveryAddressSnapshot
        ? [
            deliveryAddressSnapshot.streetAddress,
            deliveryAddressSnapshot.street,
            deliveryAddressSnapshot.barangay,
            deliveryAddressSnapshot.city,
            deliveryAddressSnapshot.province,
          ]
            .filter((part): part is string => typeof part === "string" && part.length > 0)
            .join(", ") || undefined
        : undefined;

    await sendOrderConfirmationEmail({
      to: userAccess.email,
      customerName: userAccess.name,
      orderNumber: order.orderNumber,
      fulfillmentType: parsed.fulfillmentType,
      totalAmount: Number(order.totalAmount),
      trackingUrl,
      deliveryAddress: deliveryAddressText,
      notes: parsed.notes ?? undefined,
    });

    try {
      await clearCustomerCart(userAccess.userId);
    } catch (cartError) {
      logger.error(
        { err: cartError, userId: userAccess.userId, orderId: order.id },
        "Failed to clear customer cart after order placement",
      );
    }

    revalidatePath("/menu");
    revalidatePath("/customer/orders");
    revalidatePath("/staff/orders");
    revalidatePath("/staff/kds");

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      totalAmount: Number(order.totalAmount),
    };
  } catch (error) {
    logger.error({ err: error, userId: userAccess.userId }, "Customer checkout failed");
    if (
      error instanceof Prisma.PrismaClientKnownRequestError ||
      error instanceof Prisma.PrismaClientValidationError ||
      error instanceof Prisma.PrismaClientUnknownRequestError
    ) {
      throw new Error("Unable to place order. Please try again.");
    }
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("Unable to place order. Please try again.");
  }
}

export async function placePosOrderAction(input: PosOrderInput) {
  const userAccess = await requirePermission(PERMISSIONS.POS_VIEW);
  const parsed = posOrderSchema.parse(input);

  const deliveryAddressSnapshot =
    parsed.fulfillmentType === "DELIVERY" && parsed.deliveryAddressText
      ? { streetAddress: parsed.deliveryAddressText }
      : null;

  try {
    const order = await createOrder({
      source: "POS",
      fulfillmentType: parsed.fulfillmentType,
      createdByUserId: userAccess.userId,
      diningSessionId: parsed.diningSessionId ?? null,
      discountAmount: parsed.discountAmount,
      notes: parsed.notes ?? null,
      deliveryAddressSnapshot,
      items: parsed.items,
    });

    let changeDue = 0;
    if (parsed.cashTendered != null && parsed.cashTendered > 0) {
      const paymentResult = await recordCashPayment({
        orderId: order.id,
        amount: parsed.cashTendered,
        recordedByUserId: userAccess.userId,
      });
      changeDue = paymentResult.changeDue;
    }

    await recordAuditLog({
      actorId: userAccess.userId,
      action: "POS_ORDER_CREATED",
      entityType: "Order",
      entityId: String(order.id),
      metadata: {
        orderNumber: order.orderNumber,
        fulfillmentType: parsed.fulfillmentType,
        totalAmount: Number(order.totalAmount),
      },
    });

    revalidatePath("/staff/pos");
    revalidatePath("/staff/orders");
    revalidatePath("/staff/kds");
    revalidatePath("/staff/tables");

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      taxAmount: Number(order.taxAmount),
      totalAmount: Number(order.totalAmount),
      changeDue,
    };
  } catch (error) {
    logger.error({ err: error, userId: userAccess.userId }, "POS order failed");
    if (
      error instanceof Prisma.PrismaClientKnownRequestError ||
      error instanceof Prisma.PrismaClientValidationError ||
      error instanceof Prisma.PrismaClientUnknownRequestError
    ) {
      throw new Error("Unable to create POS order.");
    }
    if (error instanceof Error) {
      throw new Error(error.message);
    }
    throw new Error("Unable to create POS order.");
  }
}
