import "server-only";
import { prisma } from "@/lib/prisma";
import type { AddCartItemInput } from "@/features/cart/schemas/cart.schema";

export interface HydratedCartItem {
  id: number;
  productId: number;
  productName: string;
  variantId?: number;
  variantName?: string;
  addonIds: number[];
  addonNames: string[];
  unitPrice: number;
  quantity: number;
  specialInstructions?: string;
}

function normalizeAddonIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  const ids = value.filter(
    (id): id is number =>
      typeof id === "number" && Number.isInteger(id) && id > 0,
  );
  return [...new Set(ids)].sort((a, b) => a - b);
}

function isSameItemSelection(
  existing: {
    productId: number;
    variantId: number | null;
    addonIdsJson: unknown;
    specialInstructions: string | null;
  },
  incoming: {
    productId: number;
    variantId: number | null;
    addonIds: number[];
    specialInstructions: string | null;
  },
): boolean {
  if (existing.productId !== incoming.productId) return false;
  if ((existing.variantId ?? null) !== (incoming.variantId ?? null)) {
    return false;
  }
  const existingNotes = (existing.specialInstructions ?? "").trim();
  const incomingNotes = (incoming.specialInstructions ?? "").trim();
  if (existingNotes !== incomingNotes) return false;

  const existingAddons = normalizeAddonIds(existing.addonIdsJson);
  const incomingAddons = normalizeAddonIds(incoming.addonIds);
  if (existingAddons.length !== incomingAddons.length) return false;
  return existingAddons.every((id, idx) => id === incomingAddons[idx]);
}

async function getOrCreateCustomerProfileId(userId: string, name?: string) {
  const profile = await prisma.customerProfile.upsert({
    where: { userId },
    update: {},
    create: { userId, fullName: name ?? "Customer" },
    select: { id: true },
  });
  return profile.id;
}

export async function getCustomerCart(
  userId: string,
): Promise<HydratedCartItem[]> {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: {
      cart: {
        include: {
          items: {
            orderBy: { createdAt: "asc" },
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  basePrice: true,
                  isAvailable: true,
                },
              },
              variant: {
                select: {
                  id: true,
                  name: true,
                  priceDelta: true,
                  isAvailable: true,
                },
              },
            },
          },
        },
      },
    },
  });

  const cartItems = profile?.cart?.items ?? [];
  if (cartItems.length === 0) return [];

  const allAddonIds = [
    ...new Set(cartItems.flatMap((item) => normalizeAddonIds(item.addonIdsJson))),
  ];
  const addons = allAddonIds.length
    ? await prisma.addon.findMany({
        where: { id: { in: allAddonIds }, isAvailable: true },
        select: { id: true, name: true, price: true },
      })
    : [];
  const addonMap = new Map(addons.map((a) => [a.id, a]));

  const hydrated: HydratedCartItem[] = [];
  for (const item of cartItems) {
    if (!item.product.isAvailable) continue;
    if (item.variantId && (!item.variant || !item.variant.isAvailable)) {
      continue;
    }

    const addonIds = normalizeAddonIds(item.addonIdsJson).filter((id) =>
      addonMap.has(id),
    );
    const addonNames = addonIds.map((id) => addonMap.get(id)!.name);
    const addonTotal = addonIds.reduce(
      (sum, id) => sum + Number(addonMap.get(id)!.price),
      0,
    );
    const unitPrice =
      Number(item.product.basePrice) +
      (item.variant ? Number(item.variant.priceDelta) : 0) +
      addonTotal;

    hydrated.push({
      id: item.id,
      productId: item.productId,
      productName: item.product.name,
      variantId: item.variant?.id,
      variantName: item.variant?.name,
      addonIds,
      addonNames,
      unitPrice,
      quantity: item.quantity,
      specialInstructions: item.specialInstructions ?? undefined,
    });
  }

  return hydrated;
}

export async function upsertCartItem(
  userId: string,
  userName: string,
  input: AddCartItemInput,
): Promise<HydratedCartItem[]> {
  const customerProfileId = await getOrCreateCustomerProfileId(userId, userName);

  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, isAvailable: true },
  });
  if (!product || !product.isAvailable) {
    throw new Error("Selected product is unavailable.");
  }

  if (input.variantId) {
    const variant = await prisma.productVariant.findFirst({
      where: {
        id: input.variantId,
        productId: input.productId,
        isAvailable: true,
      },
      select: { id: true },
    });
    if (!variant) {
      throw new Error("Selected variant is unavailable.");
    }
  }

  const normalizedAddons = normalizeAddonIds(input.addonIds);
  if (normalizedAddons.length > 0) {
    const validAddons = await prisma.addon.findMany({
      where: {
        id: { in: normalizedAddons },
        isAvailable: true,
        addonGroup: {
          products: {
            some: { productId: input.productId },
          },
        },
      },
      select: { id: true },
    });
    if (validAddons.length !== normalizedAddons.length) {
      throw new Error("One or more selected add-ons are invalid or unavailable.");
    }
  }

  const trimmedNotes = input.specialInstructions?.trim() || null;

  await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { customerProfileId },
      update: {},
      create: { customerProfileId },
      select: { id: true },
    });

    await tx.$queryRaw`SELECT id FROM cart_cart WHERE id = ${cart.id} FOR UPDATE`;

    const existingItems = await tx.cartItem.findMany({
      where: { cartId: cart.id },
      select: {
        id: true,
        productId: true,
        variantId: true,
        addonIdsJson: true,
        specialInstructions: true,
        quantity: true,
      },
    });

    const existingItem = existingItems.find((item) =>
      isSameItemSelection(item, {
        productId: input.productId,
        variantId: input.variantId ?? null,
        addonIds: normalizedAddons,
        specialInstructions: trimmedNotes,
      }),
    );

    if (existingItem) {
      await tx.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: Math.min(existingItem.quantity + input.quantity, 99),
        },
      });
    } else {
      await tx.cartItem.create({
        data: {
          cartId: cart.id,
          productId: input.productId,
          variantId: input.variantId ?? null,
          addonIdsJson: normalizedAddons,
          quantity: input.quantity,
          specialInstructions: trimmedNotes,
        },
      });
    }
  });

  return getCustomerCart(userId);
}

export async function updateCartItemQuantity(
  userId: string,
  cartItemId: number,
  quantity: number,
): Promise<HydratedCartItem[]> {
  const item = await prisma.cartItem.findFirst({
    where: {
      id: cartItemId,
      cart: { customerProfile: { userId } },
    },
    select: { id: true },
  });

  if (!item) {
    throw new Error("Cart item not found.");
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity: Math.min(quantity, 99) },
    });
  }

  return getCustomerCart(userId);
}

export async function removeCartItem(
  userId: string,
  cartItemId: number,
): Promise<HydratedCartItem[]> {
  const item = await prisma.cartItem.findFirst({
    where: {
      id: cartItemId,
      cart: { customerProfile: { userId } },
    },
    select: { id: true },
  });

  if (item) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  }

  return getCustomerCart(userId);
}

export async function clearCustomerCart(userId: string): Promise<void> {
  const profile = await prisma.customerProfile.findUnique({
    where: { userId },
    select: { cart: { select: { id: true } } },
  });
  if (!profile?.cart) return;

  await prisma.cartItem.deleteMany({
    where: { cartId: profile.cart.id },
  });
}
