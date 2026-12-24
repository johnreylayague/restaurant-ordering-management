import { z } from "zod";

export const addCartItemSchema = z.object({
  productId: z.number().int().positive(),
  variantId: z.number().int().positive().nullable().optional(),
  addonIds: z.array(z.number().int().positive()).max(50).optional().default([]),
  quantity: z.number().int().min(1).max(99),
  specialInstructions: z.string().trim().max(500).nullable().optional(),
});

export const updateCartItemQuantitySchema = z.object({
  cartItemId: z.number().int().positive(),
  quantity: z.number().int().min(0).max(99),
});

export const removeCartItemSchema = z.object({
  cartItemId: z.number().int().positive(),
});

export type AddCartItemInput = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemQuantityInput = z.infer<
  typeof updateCartItemQuantitySchema
>;
export type RemoveCartItemInput = z.infer<typeof removeCartItemSchema>;
