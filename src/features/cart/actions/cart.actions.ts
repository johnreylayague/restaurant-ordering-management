"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { logger } from "@/lib/logger";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  addCartItemSchema,
  removeCartItemSchema,
  updateCartItemQuantitySchema,
  type AddCartItemInput,
  type RemoveCartItemInput,
  type UpdateCartItemQuantityInput,
} from "@/features/cart/schemas/cart.schema";
import {
  clearCustomerCart,
  removeCartItem,
  updateCartItemQuantity,
  upsertCartItem,
} from "@/features/cart/services/cart.service";

function toCartErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ZodError) {
    return error.issues[0]?.message ?? "Invalid cart item data.";
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError ||
    error instanceof Prisma.PrismaClientValidationError ||
    error instanceof Prisma.PrismaClientUnknownRequestError
  ) {
    return fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}

export async function addCartItemAction(input: AddCartItemInput) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_ACCESS);
  try {
    const parsed = addCartItemSchema.parse(input);
    const items = await upsertCartItem(
      userAccess.userId,
      userAccess.name,
      parsed,
    );
    revalidatePath("/menu");
    return items;
  } catch (error) {
    logger.error(
      { err: error, userId: userAccess.userId },
      "Failed to add cart item",
    );
    throw new Error(toCartErrorMessage(error, "Unable to add item to cart."));
  }
}

export async function updateCartItemQuantityAction(
  input: UpdateCartItemQuantityInput,
) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_ACCESS);
  try {
    const parsed = updateCartItemQuantitySchema.parse(input);
    const items = await updateCartItemQuantity(
      userAccess.userId,
      parsed.cartItemId,
      parsed.quantity,
    );
    revalidatePath("/menu");
    return items;
  } catch (error) {
    logger.error(
      { err: error, userId: userAccess.userId },
      "Failed to update cart item quantity",
    );
    throw new Error(
      toCartErrorMessage(error, "Unable to update cart item quantity."),
    );
  }
}

export async function removeCartItemAction(input: RemoveCartItemInput) {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_ACCESS);
  try {
    const parsed = removeCartItemSchema.parse(input);
    const items = await removeCartItem(userAccess.userId, parsed.cartItemId);
    revalidatePath("/menu");
    return items;
  } catch (error) {
    logger.error(
      { err: error, userId: userAccess.userId },
      "Failed to remove cart item",
    );
    throw new Error(
      toCartErrorMessage(error, "Unable to remove item from cart."),
    );
  }
}

export async function clearCartAction() {
  const userAccess = await requirePermission(PERMISSIONS.CUSTOMER_ACCESS);
  try {
    await clearCustomerCart(userAccess.userId);
    revalidatePath("/menu");
  } catch (error) {
    logger.error(
      { err: error, userId: userAccess.userId },
      "Failed to clear cart",
    );
    throw new Error(toCartErrorMessage(error, "Unable to clear cart."));
  }
}
