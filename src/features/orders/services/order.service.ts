import "server-only";
import { randomBytes } from "crypto";
import type { FulfillmentType, OrderSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { calculateOrderPricing } from "@/features/orders/services/order-pricing.service";

export interface CreateOrderItemRequest {
  productId: number;
  variantId?: number | null;
  addonIds?: number[];
  quantity: number;
  specialInstructions?: string | null;
}

export interface CreateOrderRequest {
  source: OrderSource;
  fulfillmentType: FulfillmentType;
  customerProfileId?: number | null;
  createdByUserId?: string | null;
  diningSessionId?: number | null;
  discountAmount?: number;
  notes?: string | null;
  deliveryAddressSnapshot?: Record<string, unknown> | null;
  items: CreateOrderItemRequest[];
}

export function generateOrderNumber(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(2).toString("hex").toUpperCase();
  return `ORD-${y}${m}${d}-${suffix}`;
}

/**
 * Centralized transactional Order Engine shared by Customer Portal and POS.
 * Looks up authoritative prices from DB, computes totals server-side,
 * snapshots item/variant/add-on names & prices, and writes initial OrderStatusHistory.
 */
export async function createOrder(request: CreateOrderRequest) {
  if (request.items.length === 0) {
    throw new Error("Order must include at least one item.");
  }

  if (request.fulfillmentType === "DINE_IN" && !request.diningSessionId) {
    throw new Error("Dine-in orders must be attached to an open dining session.");
  }

  if (
    request.fulfillmentType === "DELIVERY" &&
    !request.deliveryAddressSnapshot
  ) {
    throw new Error("Delivery orders require a delivery address.");
  }

  return prisma.$transaction(async (tx) => {
    const settings = await tx.restaurantSettings.findUnique({
      where: { id: 1 },
    });

    const taxRatePercent = settings ? Number(settings.taxRate) : 12;
    const taxInclusive = settings ? settings.taxInclusive : true;
    const defaultDeliveryFee = settings ? Number(settings.defaultDeliveryFee) : 50;

    if (request.diningSessionId) {
      const session = await tx.diningSession.findUnique({
        where: { id: request.diningSessionId },
      });
      if (!session || session.status !== "OPEN") {
        throw new Error("Dining session is not open.");
      }
    }

    const productIds = [...new Set(request.items.map((i) => i.productId))];
    const products = await tx.product.findMany({
      where: { id: { in: productIds } },
      include: { variants: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const allAddonIds = [
      ...new Set(request.items.flatMap((i) => i.addonIds ?? [])),
    ];
    const addons = allAddonIds.length
      ? await tx.addon.findMany({ where: { id: { in: allAddonIds } } })
      : [];
    const addonMap = new Map(addons.map((a) => [a.id, a]));

    const preparedItems = request.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product || !product.isAvailable) {
        throw new Error(`Product ${item.productId} is unavailable.`);
      }

      let variantName: string | null = null;
      let unitPrice = Number(product.basePrice);

      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant || !variant.isAvailable) {
          throw new Error(`Selected variant is unavailable for ${product.name}.`);
        }
        variantName = variant.name;
        unitPrice += Number(variant.priceDelta);
      }

      const itemAddons = (item.addonIds ?? []).map((addonId) => {
        const addon = addonMap.get(addonId);
        if (!addon || !addon.isAvailable) {
          throw new Error(`Selected add-on ${addonId} is unavailable.`);
        }
        return {
          addonId: addon.id,
          addonNameSnapshot: addon.name,
          unitPriceSnapshot: Number(addon.price),
          quantity: 1,
        };
      });

      const addonTotalPerUnit = itemAddons.reduce(
        (sum, a) => sum + a.unitPriceSnapshot * a.quantity,
        0,
      );
      const lineTotal = (unitPrice + addonTotalPerUnit) * item.quantity;

      return {
        productId: product.id,
        variantId: item.variantId ?? null,
        productNameSnapshot: product.name,
        variantNameSnapshot: variantName,
        unitPriceSnapshot: unitPrice,
        addonTotalPerUnit,
        quantity: item.quantity,
        lineTotal,
        specialInstructions: item.specialInstructions ?? null,
        addons: itemAddons,
      };
    });

    const pricing = calculateOrderPricing({
      lines: preparedItems.map((i) => ({
        unitPrice: i.unitPriceSnapshot,
        addonTotalPerUnit: i.addonTotalPerUnit,
        quantity: i.quantity,
      })),
      discountAmount: request.discountAmount ?? 0,
      deliveryFee:
        request.fulfillmentType === "DELIVERY" ? defaultDeliveryFee : 0,
      taxRatePercent,
      taxInclusive,
    });

    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        source: request.source,
        fulfillmentType: request.fulfillmentType,
        status: "PENDING",
        paymentStatus: "PENDING",
        customerProfileId: request.customerProfileId ?? null,
        createdByUserId: request.createdByUserId ?? null,
        diningSessionId: request.diningSessionId ?? null,
        subtotal: pricing.subtotal,
        discountAmount: pricing.discountAmount,
        taxAmount: pricing.taxAmount,
        deliveryFee: pricing.deliveryFee,
        totalAmount: pricing.totalAmount,
        notes: request.notes ?? null,
        items: {
          create: preparedItems.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            productNameSnapshot: item.productNameSnapshot,
            variantNameSnapshot: item.variantNameSnapshot,
            unitPriceSnapshot: item.unitPriceSnapshot,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
            specialInstructions: item.specialInstructions,
            addons: {
              create: item.addons,
            },
          })),
        },
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: "PENDING",
            changedByUserId: request.createdByUserId ?? null,
            reason: `Order created via ${request.source}`,
          },
        },
        delivery:
          request.fulfillmentType === "DELIVERY" &&
          request.deliveryAddressSnapshot
            ? {
                create: {
                  addressSnapshot: request.deliveryAddressSnapshot as object,
                  status: "PENDING",
                },
              }
            : undefined,
      },
      include: {
        items: { include: { addons: true } },
        statusHistory: true,
        delivery: true,
      },
    });

    return order;
  });
}
