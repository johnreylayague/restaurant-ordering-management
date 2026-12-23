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

export const posFormSchema = z
  .object({
    fulfillmentType: z.enum(["PICKUP", "DINE_IN", "DELIVERY"]),
    diningSessionId: z.string(),
    deliveryAddressText: z.string().trim().max(400),
    discountAmount: z
      .string()
      .refine(
        (v) =>
          v === "" ||
          (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 999999),
        {
          message: "Discount must be between 0 and 999,999",
        },
      ),
    cashTendered: z
      .string()
      .refine(
        (v) =>
          v === "" ||
          (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 9999999),
        {
          message: "Cash tendered must be a valid non-negative amount",
        },
      ),
    notes: z.string().trim().max(500),
  })
  .superRefine((data, ctx) => {
    if (
      data.fulfillmentType === "DELIVERY" &&
      !data.deliveryAddressText.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Delivery address is required",
        path: ["deliveryAddressText"],
      });
    }
    if (data.fulfillmentType === "DINE_IN" && !data.diningSessionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please select an open table session",
        path: ["diningSessionId"],
      });
    }
  });

export type CustomerCheckoutInput = z.infer<typeof customerCheckoutSchema>;
export type PosOrderInput = z.infer<typeof posOrderSchema>;
export type PosFormValues = z.infer<typeof posFormSchema>;
