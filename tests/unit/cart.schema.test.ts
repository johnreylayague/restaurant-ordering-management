import { describe, expect, it } from "vitest";
import {
  addCartItemSchema,
  removeCartItemSchema,
  updateCartItemQuantitySchema,
} from "@/features/cart/schemas/cart.schema";

describe("addCartItemSchema", () => {
  it("accepts minimal valid input and defaults addonIds to empty array", () => {
    const parsed = addCartItemSchema.safeParse({
      productId: 1,
      quantity: 1,
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.addonIds).toEqual([]);
    }
  });

  it("accepts full valid input and trims specialInstructions", () => {
    const parsed = addCartItemSchema.safeParse({
      productId: 10,
      variantId: 2,
      addonIds: [3, 5],
      quantity: 99,
      specialInstructions: "  No onions please  ",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.specialInstructions).toBe("No onions please");
      expect(parsed.data.quantity).toBe(99);
    }
  });

  it("accepts nullable variantId and specialInstructions", () => {
    const parsed = addCartItemSchema.safeParse({
      productId: 1,
      variantId: null,
      quantity: 2,
      specialInstructions: null,
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects quantities outside 1 to 99 or non-integers", () => {
    for (const quantity of [0, -1, 100, 1.5]) {
      const parsed = addCartItemSchema.safeParse({
        productId: 1,
        quantity,
      });
      expect(parsed.success).toBe(false);
    }
  });

  it("rejects invalid, zero, negative, or non-integer productId and variantId", () => {
    for (const badId of [0, -5, 1.2, "1"]) {
      expect(
        addCartItemSchema.safeParse({ productId: badId, quantity: 1 }).success,
      ).toBe(false);
      expect(
        addCartItemSchema.safeParse({
          productId: 1,
          variantId: badId,
          quantity: 1,
        }).success,
      ).toBe(false);
    }
  });

  it("rejects invalid addonIds and more than 50 addons", () => {
    expect(
      addCartItemSchema.safeParse({
        productId: 1,
        quantity: 1,
        addonIds: [1, -2],
      }).success,
    ).toBe(false);

    expect(
      addCartItemSchema.safeParse({
        productId: 1,
        quantity: 1,
        addonIds: Array.from({ length: 51 }, (_, idx) => idx + 1),
      }).success,
    ).toBe(false);
  });

  it("enforces max length of 500 for specialInstructions", () => {
    expect(
      addCartItemSchema.safeParse({
        productId: 1,
        quantity: 1,
        specialInstructions: "a".repeat(500),
      }).success,
    ).toBe(true);

    expect(
      addCartItemSchema.safeParse({
        productId: 1,
        quantity: 1,
        specialInstructions: "a".repeat(501),
      }).success,
    ).toBe(false);
  });
});

describe("updateCartItemQuantitySchema", () => {
  it("allows quantity 0 to remove an item and bounds up to 99", () => {
    for (const quantity of [0, 1, 50, 99]) {
      const parsed = updateCartItemQuantitySchema.safeParse({
        cartItemId: 7,
        quantity,
      });
      expect(parsed.success).toBe(true);
    }
  });

  it("rejects negative, > 99, or non-integer quantities", () => {
    for (const quantity of [-1, 100, 2.5]) {
      const parsed = updateCartItemQuantitySchema.safeParse({
        cartItemId: 7,
        quantity,
      });
      expect(parsed.success).toBe(false);
    }
  });

  it("rejects invalid cartItemId", () => {
    for (const cartItemId of [0, -3, 1.5]) {
      const parsed = updateCartItemQuantitySchema.safeParse({
        cartItemId,
        quantity: 1,
      });
      expect(parsed.success).toBe(false);
    }
  });
});

describe("removeCartItemSchema", () => {
  it("accepts a positive integer cartItemId", () => {
    expect(removeCartItemSchema.safeParse({ cartItemId: 42 }).success).toBe(
      true,
    );
  });

  it("rejects zero, negative, or non-integer cartItemId", () => {
    for (const cartItemId of [0, -1, 3.14]) {
      expect(removeCartItemSchema.safeParse({ cartItemId }).success).toBe(
        false,
      );
    }
  });
});
