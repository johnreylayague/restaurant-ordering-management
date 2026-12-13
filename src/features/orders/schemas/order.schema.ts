import { z } from "zod";

export const orderItemInputSchema = z.object({
  productId: z.coerce.number().int().positive(),
  variantId: z.coerce.number().int().positive().optional().nullable(),
  addonIds: z.array(z.coerce.number().int().positive()).max(20).optional().default([]),
  quantity: z.coerce.number().int().min(1).max(99),
  specialInstructions: z.string().trim().max(300).optional().nullable(),
});

export const customerCheckoutSchema = z.object({
  fulfillmentType: z.enum(["DELIVERY", "PICKUP", "DINE_IN"]),
  paymentMethod: z.enum(["CASH", "ONLINE_PLACEHOLDER"]),
  addressId: z.coerce.number().int().positive().optional().nullable(),
  deliveryAddressText: z.string().trim().max(400).optional().nullable(),
  diningSessionId: z.coerce.number().int().positive().optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
  items: z.array(orderItemInputSchema).min(1, "Add at least one item to your cart"),
});

export const posOrderSchema = z.object({
  fulfillmentType: z.enum(["DINE_IN", "PICKUP", "DELIVERY"]),
  diningSessionId: z.coerce.number().int().positive().optional().nullable(),
  deliveryAddressText: z.string().trim().max(400).optional().nullable(),
  discountAmount: z.coerce.number().min(0).max(999999).default(0),
  notes: z.string().trim().max(500).optional().nullable(),
  cashTendered: z.coerce.number().min(0).max(9999999).optional().nullable(),
  items: z.array(orderItemInputSchema).min(1, "Select at least one item"),
});

export type CustomerCheckoutInput = z.infer<typeof customerCheckoutSchema>;
export type PosOrderInput = z.infer<typeof posOrderSchema>;
