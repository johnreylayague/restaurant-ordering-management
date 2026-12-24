import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockPrisma = {
  customerProfile: {
    findUnique: vi.fn(),
    upsert: vi.fn(),
  },
  product: {
    findUnique: vi.fn(),
  },
  productVariant: {
    findFirst: vi.fn(),
  },
  addon: {
    findMany: vi.fn(),
  },
  cartItem: {
    findFirst: vi.fn(),
    update: vi.fn(),
    create: vi.fn(),
    delete: vi.fn(),
    deleteMany: vi.fn(),
  },
  $transaction: vi.fn(),
};

vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

const {
  clearCustomerCart,
  getCustomerCart,
  removeCartItem,
  updateCartItemQuantity,
  upsertCartItem,
} = await import("@/features/cart/services/cart.service");

describe("cart.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getCustomerCart", () => {
    it("returns an empty array when the customer has no cart items", async () => {
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      await expect(getCustomerCart("user-1")).resolves.toEqual([]);
      expect(mockPrisma.addon.findMany).not.toHaveBeenCalled();
    });

    it("hydrates prices and filters unavailable products, variants, and addons", async () => {
      mockPrisma.customerProfile.findUnique.mockResolvedValue({
        cart: {
          items: [
            {
              id: 1,
              productId: 10,
              variantId: 20,
              addonIdsJson: [5, 2, 5, 99],
              quantity: 2,
              specialInstructions: "Extra crispy",
              product: {
                id: 10,
                name: "Adobo",
                basePrice: 150,
                isAvailable: true,
              },
              variant: {
                id: 20,
                name: "Large",
                priceDelta: 40,
                isAvailable: true,
              },
            },
            {
              id: 2,
              productId: 11,
              variantId: null,
              addonIdsJson: [],
              quantity: 1,
              specialInstructions: null,
              product: {
                id: 11,
                name: "Sold Out",
                basePrice: 100,
                isAvailable: false,
              },
              variant: null,
            },
            {
              id: 3,
              productId: 12,
              variantId: 21,
              addonIdsJson: [],
              quantity: 1,
              specialInstructions: null,
              product: {
                id: 12,
                name: "Sinigang",
                basePrice: 180,
                isAvailable: true,
              },
              variant: {
                id: 21,
                name: "Family",
                priceDelta: 100,
                isAvailable: false,
              },
            },
          ],
        },
      });
      mockPrisma.addon.findMany.mockResolvedValue([
        { id: 2, name: "Garlic Rice", price: 30 },
        { id: 5, name: "Egg", price: 15 },
      ]);

      const result = await getCustomerCart("user-1");

      expect(result).toEqual([
        {
          id: 1,
          productId: 10,
          productName: "Adobo",
          variantId: 20,
          variantName: "Large",
          addonIds: [2, 5],
          addonNames: ["Garlic Rice", "Egg"],
          unitPrice: 235,
          quantity: 2,
          specialInstructions: "Extra crispy",
        },
      ]);
    });
  });

  describe("upsertCartItem", () => {
    it("throws when product is missing or unavailable", async () => {
      mockPrisma.customerProfile.upsert.mockResolvedValue({ id: 9 });
      mockPrisma.product.findUnique.mockResolvedValue({
        id: 10,
        isAvailable: false,
      });

      await expect(
        upsertCartItem("user-1", "Test", {
          productId: 10,
          quantity: 1,
          addonIds: [],
        }),
      ).rejects.toThrow("Selected product is unavailable.");
    });

    it("throws when variant is missing or unavailable", async () => {
      mockPrisma.customerProfile.upsert.mockResolvedValue({ id: 9 });
      mockPrisma.product.findUnique.mockResolvedValue({
        id: 10,
        isAvailable: true,
      });
      mockPrisma.productVariant.findFirst.mockResolvedValue(null);

      await expect(
        upsertCartItem("user-1", "Test", {
          productId: 10,
          variantId: 99,
          quantity: 1,
          addonIds: [],
        }),
      ).rejects.toThrow("Selected variant is unavailable.");
    });

    it("throws when any addon is invalid or unavailable", async () => {
      mockPrisma.customerProfile.upsert.mockResolvedValue({ id: 9 });
      mockPrisma.product.findUnique.mockResolvedValue({
        id: 10,
        isAvailable: true,
      });
      mockPrisma.addon.findMany.mockResolvedValue([{ id: 1 }]);

      await expect(
        upsertCartItem("user-1", "Test", {
          productId: 10,
          quantity: 1,
          addonIds: [1, 2],
        }),
      ).rejects.toThrow("One or more selected add-ons are invalid or unavailable.");
    });

    it("merges quantity capped at 99 when matching item already exists", async () => {
      mockPrisma.customerProfile.upsert.mockResolvedValue({ id: 9 });
      mockPrisma.product.findUnique.mockResolvedValue({
        id: 10,
        isAvailable: true,
      });
      mockPrisma.addon.findMany.mockResolvedValue([{ id: 1 }, { id: 2 }]);
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      const tx = {
        $queryRaw: vi.fn().mockResolvedValue([]),
        cart: {
          upsert: vi.fn().mockResolvedValue({
            id: 50,
          }),
        },
        cartItem: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: 7,
              productId: 10,
              variantId: null,
              addonIdsJson: [2, 1],
              specialInstructions: "Less salt",
              quantity: 95,
            },
          ]),
          update: vi.fn(),
          create: vi.fn(),
        },
      };
      mockPrisma.$transaction.mockImplementation(
        async (fn: (client: typeof tx) => unknown) => fn(tx),
      );

      await upsertCartItem("user-1", "Test", {
        productId: 10,
        quantity: 10,
        addonIds: [1, 2],
        specialInstructions: "  Less salt  ",
      });

      expect(tx.cartItem.update).toHaveBeenCalledWith({
        where: { id: 7 },
        data: { quantity: 99 },
      });
      expect(tx.cartItem.create).not.toHaveBeenCalled();
    });

    it("creates a new cart item when selection differs", async () => {
      mockPrisma.customerProfile.upsert.mockResolvedValue({ id: 9 });
      mockPrisma.product.findUnique.mockResolvedValue({
        id: 10,
        isAvailable: true,
      });
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      const tx = {
        $queryRaw: vi.fn().mockResolvedValue([]),
        cart: {
          upsert: vi.fn().mockResolvedValue({
            id: 50,
          }),
        },
        cartItem: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: 7,
              productId: 10,
              variantId: null,
              addonIdsJson: [],
              specialInstructions: "No ice",
              quantity: 1,
            },
          ]),
          update: vi.fn(),
          create: vi.fn(),
        },
      };
      mockPrisma.$transaction.mockImplementation(
        async (fn: (client: typeof tx) => unknown) => fn(tx),
      );

      await upsertCartItem("user-1", "Test", {
        productId: 10,
        quantity: 2,
        addonIds: [],
        specialInstructions: "With ice",
      });

      expect(tx.cartItem.create).toHaveBeenCalledWith({
        data: {
          cartId: 50,
          productId: 10,
          variantId: null,
          addonIdsJson: [],
          quantity: 2,
          specialInstructions: "With ice",
        },
      });
      expect(tx.cartItem.update).not.toHaveBeenCalled();
    });
  });

  describe("updateCartItemQuantity", () => {
    it("throws when the cart item is not found for the user", async () => {
      mockPrisma.cartItem.findFirst.mockResolvedValue(null);

      await expect(updateCartItemQuantity("user-1", 99, 2)).rejects.toThrow(
        "Cart item not found.",
      );
    });

    it("deletes the item when quantity is 0 or less", async () => {
      mockPrisma.cartItem.findFirst.mockResolvedValue({ id: 5 });
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      await updateCartItemQuantity("user-1", 5, 0);

      expect(mockPrisma.cartItem.delete).toHaveBeenCalledWith({
        where: { id: 5 },
      });
    });

    it("updates quantity capped at 99 when quantity is positive", async () => {
      mockPrisma.cartItem.findFirst.mockResolvedValue({ id: 5 });
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      await updateCartItemQuantity("user-1", 5, 150);

      expect(mockPrisma.cartItem.update).toHaveBeenCalledWith({
        where: { id: 5 },
        data: { quantity: 99 },
      });
    });
  });

  describe("removeCartItem", () => {
    it("deletes the item if it exists", async () => {
      mockPrisma.cartItem.findFirst.mockResolvedValue({ id: 5 });
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      await removeCartItem("user-1", 5);

      expect(mockPrisma.cartItem.delete).toHaveBeenCalledWith({
        where: { id: 5 },
      });
    });

    it("does not throw or delete when item does not exist", async () => {
      mockPrisma.cartItem.findFirst.mockResolvedValue(null);
      mockPrisma.customerProfile.findUnique.mockResolvedValue(null);

      await expect(removeCartItem("user-1", 999)).resolves.toEqual([]);
      expect(mockPrisma.cartItem.delete).not.toHaveBeenCalled();
    });
  });

  describe("clearCustomerCart", () => {
    it("does nothing when customer has no cart", async () => {
      mockPrisma.customerProfile.findUnique.mockResolvedValue({ cart: null });

      await clearCustomerCart("user-1");

      expect(mockPrisma.cartItem.deleteMany).not.toHaveBeenCalled();
    });

    it("deletes all items for the customer cart", async () => {
      mockPrisma.customerProfile.findUnique.mockResolvedValue({
        cart: { id: 44 },
      });

      await clearCustomerCart("user-1");

      expect(mockPrisma.cartItem.deleteMany).toHaveBeenCalledWith({
        where: { cartId: 44 },
      });
    });
  });
});
