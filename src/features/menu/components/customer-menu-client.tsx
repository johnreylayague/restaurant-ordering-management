"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  checkoutFormSchema,
  type CheckoutFormValues,
} from "@/features/menu/schemas/menu.schema";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuCheck,
  LuClock,
  LuMapPin,
  LuMinus,
  LuPlus,
  LuShoppingBag,
  LuTrash2,
  LuUtensils,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  addCartItemAction,
  clearCartAction,
  removeCartItemAction,
  updateCartItemQuantityAction,
} from "@/features/cart/actions/cart.actions";
import type { HydratedCartItem } from "@/features/cart/services/cart.service";
import { placeCustomerOrderAction } from "@/features/orders/actions/order.actions";
import { ROUTES } from "@/lib/constants/routes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { formatPHP } from "@/lib/currency";

export interface CustomerMenuVariant {
  id: number;
  name: string;
  priceDelta: number;
}

export interface CustomerMenuAddon {
  id: number;
  name: string;
  price: number;
}

export interface CustomerMenuAddonGroup {
  id: number;
  name: string;
  minSelect: number;
  maxSelect: number;
  isRequired: boolean;
  addons: CustomerMenuAddon[];
}

export interface CustomerMenuProductImage {
  id: number;
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface CustomerMenuProduct {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  images: CustomerMenuProductImage[];
  basePrice: number;
  prepTimeMinutes: number;
  variants: CustomerMenuVariant[];
  addonGroups: CustomerMenuAddonGroup[];
}

export interface CustomerMenuCategory {
  id: number;
  name: string;
  description: string | null;
  products: CustomerMenuProduct[];
}

export interface SavedAddressOption {
  id: number;
  label: string;
  summary: string;
  latitude: number | null;
  longitude: number | null;
}

export interface OpenTableSessionOption {
  id: number;
  tableNumber: string;
}

const GUEST_CART_STORAGE_KEY = "kusina_guest_cart";

const guestCartItemSchema = z.object({
  key: z.string().min(1),
  productId: z.number().int().positive(),
  productName: z.string().min(1),
  variantId: z.number().int().positive().nullable(),
  variantName: z.string().nullable(),
  addonIds: z.array(z.number().int().positive()),
  addonNames: z.array(z.string()),
  unitPrice: z.number().finite().nonnegative(),
  quantity: z.number().int().min(1).max(99),
  specialInstructions: z.string(),
});

const guestCartSchema = z.array(guestCartItemSchema);

interface CartItem {
  key: string;
  cartItemId?: number;
  productId: number;
  productName: string;
  variantId: number | null;
  variantName: string | null;
  addonIds: number[];
  addonNames: string[];
  unitPrice: number;
  quantity: number;
  specialInstructions: string;
}

function toCartItems(items: HydratedCartItem[]): CartItem[] {
  return items.map((item) => ({
    key: [
      item.productId,
      item.variantId ?? "none",
      [...item.addonIds].sort((a, b) => a - b).join(","),
      (item.specialInstructions ?? "").trim(),
    ].join("|"),
    cartItemId: item.id,
    productId: item.productId,
    productName: item.productName,
    variantId: item.variantId ?? null,
    variantName: item.variantName ?? null,
    addonIds: item.addonIds,
    addonNames: item.addonNames,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    specialInstructions: item.specialInstructions ?? "",
  }));
}

interface CustomerMenuClientProps {
  categories: CustomerMenuCategory[];
  hasActiveFilters?: boolean;
  isSignedIn: boolean;
  isAuthenticated?: boolean;
  initialCart?: HydratedCartItem[];
  savedAddresses: SavedAddressOption[];
  openSessions: OpenTableSessionOption[];
  taxRate: number;
  taxInclusive: boolean;
}

function roundMoney(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function CustomerMenuClient({
  categories,
  hasActiveFilters = false,
  isSignedIn,
  isAuthenticated = false,
  initialCart = [],
  savedAddresses,
  openSessions,
  taxRate,
  taxInclusive,
}: CustomerMenuClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isCartMutating, startCartTransition] = useTransition();
  const [cart, setCart] = useState<CartItem[]>(() =>
    isAuthenticated ? toCartItems(initialCart) : [],
  );
  const [hasLoadedGuestCart, setHasLoadedGuestCart] = useState(false);

  useEffect(() => {
    if (isAuthenticated) return;
    try {
      const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
      if (raw) {
        const parsed = guestCartSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          setCart(parsed.data);
        } else {
          window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        }
      }
    } catch {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
    } finally {
      setHasLoadedGuestCart(true);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated || !hasLoadedGuestCart) return;
    try {
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, isAuthenticated, hasLoadedGuestCart]);

  // Customization modal state
  const [selectedProduct, setSelectedProduct] =
    useState<CustomerMenuProduct | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<number[]>([]);
  const [customQty, setCustomQty] = useState<number>(1);
  const [customNotes, setCustomNotes] = useState<string>("");

  // Checkout form
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      fulfillmentType: "PICKUP",
      paymentMethod: "CASH",
      addressId: savedAddresses[0]?.id ? String(savedAddresses[0].id) : "",
      deliveryAddressText: "",
      diningSessionId: openSessions[0]?.id ? String(openSessions[0].id) : "",
      notes: "",
    },
  });

  const fulfillmentType = watch("fulfillmentType");
  const addressId = watch("addressId");
  const selectedSavedAddress = useMemo(
    () =>
      addressId
        ? (savedAddresses.find((a) => String(a.id) === addressId) ?? null)
        : null,
    [addressId, savedAddresses],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  const estimatedTax = useMemo(() => {
    const rate = Math.max(taxRate, 0) / 100;
    if (taxInclusive) {
      return rate > 0 ? roundMoney(cartSubtotal - cartSubtotal / (1 + rate)) : 0;
    }
    return roundMoney(cartSubtotal * rate);
  }, [cartSubtotal, taxRate, taxInclusive]);

  const estimatedTotal = taxInclusive
    ? cartSubtotal
    : roundMoney(cartSubtotal + estimatedTax);

  function openProductCustomizer(product: CustomerMenuProduct) {
    setSelectedProduct(product);
    setActiveImageIndex(0);
    setSelectedVariantId(product.variants[0]?.id ? String(product.variants[0].id) : "");
    setSelectedAddonIds([]);
    setCustomQty(1);
    setCustomNotes("");
  }

  function toggleAddon(addonId: number) {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId],
    );
  }

  function addProductToCart() {
    if (!selectedProduct) return;
    const product = selectedProduct;
    const variant = product.variants.find(
      (v) => String(v.id) === selectedVariantId,
    );
    const allAddons = product.addonGroups.flatMap((g) => g.addons);
    const chosenAddons = allAddons.filter((a) =>
      selectedAddonIds.includes(a.id),
    );
    const notesTrimmed = customNotes.trim();

    if (isAuthenticated) {
      startCartTransition(async () => {
        try {
          const updated = await addCartItemAction({
            productId: product.id,
            variantId: variant?.id ?? null,
            addonIds: chosenAddons.map((a) => a.id),
            quantity: customQty,
            specialInstructions: notesTrimmed || null,
          });
          setCart(toCartItems(updated));
          toast.success(`Added ${product.name} to cart`);
          setSelectedProduct(null);
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to add item to cart",
          );
        }
      });
      return;
    }

    const unitPrice =
      product.basePrice +
      (variant?.priceDelta ?? 0) +
      chosenAddons.reduce((s, a) => s + a.price, 0);

    const key = [
      product.id,
      variant?.id ?? "none",
      [...selectedAddonIds].sort((a, b) => a - b).join(","),
      notesTrimmed,
    ].join("|");

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(i.quantity + customQty, 99) }
            : i,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          productName: product.name,
          variantId: variant?.id ?? null,
          variantName: variant?.name ?? null,
          addonIds: chosenAddons.map((a) => a.id),
          addonNames: chosenAddons.map((a) => a.name),
          unitPrice,
          quantity: customQty,
          specialInstructions: notesTrimmed,
        },
      ];
    });

    toast.success(`Added ${product.name} to cart`);
    setSelectedProduct(null);
  }

  function updateCartItemQuantity(key: string, delta: number) {
    const target = cart.find((item) => item.key === key);
    if (!target) return;
    const nextQuantity = target.quantity + delta;

    if (isAuthenticated && target.cartItemId !== undefined) {
      const cartItemId = target.cartItemId;
      startCartTransition(async () => {
        try {
          const updated =
            nextQuantity <= 0
              ? await removeCartItemAction({ cartItemId })
              : await updateCartItemQuantityAction({
                  cartItemId,
                  quantity: nextQuantity,
                });
          setCart(toCartItems(updated));
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to update cart",
          );
        }
      });
      return;
    }

    const clampedQuantity = Math.min(nextQuantity, 99);
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: clampedQuantity } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeCartItem(key: string) {
    const target = cart.find((item) => item.key === key);
    if (!target) return;

    if (isAuthenticated && target.cartItemId !== undefined) {
      const cartItemId = target.cartItemId;
      startCartTransition(async () => {
        try {
          const updated = await removeCartItemAction({ cartItemId });
          setCart(toCartItems(updated));
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to remove item",
          );
        }
      });
      return;
    }

    setCart((prev) => prev.filter((item) => item.key !== key));
  }

  function handleClearCart() {
    if (isAuthenticated) {
      startCartTransition(async () => {
        try {
          await clearCartAction();
          setCart([]);
        } catch (err) {
          toast.error(
            err instanceof Error ? err.message : "Failed to clear cart",
          );
        }
      });
      return;
    }
    setCart([]);
  }

  function onCheckoutSubmit(values: CheckoutFormValues) {
    if (!isSignedIn) {
      router.push(ROUTES.AUTH.SIGN_IN);
      return;
    }
    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    startTransition(async () => {
      try {
        const result = await placeCustomerOrderAction({
          fulfillmentType: values.fulfillmentType,
          paymentMethod: values.paymentMethod,
          addressId:
            values.fulfillmentType === "DELIVERY" && values.addressId
              ? Number(values.addressId)
              : null,
          deliveryAddressText:
            values.fulfillmentType === "DELIVERY" && !values.addressId
              ? values.deliveryAddressText
              : null,
          diningSessionId:
            values.fulfillmentType === "DINE_IN" && values.diningSessionId
              ? Number(values.diningSessionId)
              : null,
          notes: values.notes || null,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            addonIds: item.addonIds,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions || null,
          })),
        });
        toast.success(`Order ${result.orderNumber} placed!`);
        setCart([]);
        router.push(`/customer/orders/${result.orderId}`);
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Failed to place order",
        );
      }
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        {categories.every((c) => c.products.length === 0) ? (
          <EmptyState
            icon={<LuUtensils className="h-6 w-6" />}
            title={
              hasActiveFilters
                ? "No matching dishes"
                : "No menu items available"
            }
            description={
              hasActiveFilters
                ? "No dishes match your current search or category filter."
                : "Check back soon for fresh dishes from our kitchen."
            }
            action={
              hasActiveFilters ? (
                <Link
                  href="/menu"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          categories.map(
            (category) =>
              category.products.length > 0 && (
                <section key={category.id} className="space-y-4">
                  {/* Category Header */}
                  <div className="flex flex-wrap items-end justify-between gap-2 border-b pb-3">
                    <div className="flex items-start gap-3">
                      <span
                        className="mt-1 h-5 w-1 shrink-0 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                      <div className="space-y-0.5">
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                          {category.name}
                        </h2>
                        {category.description && (
                          <p className="text-sm text-muted-foreground">
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      {category.products.length}{" "}
                      {category.products.length === 1 ? "dish" : "dishes"}
                    </span>
                  </div>

                  {/* Product Grid */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    {category.products.map((product) => {
                      const coverUrl =
                        product.images[0]?.imageUrl ?? product.imageUrl;
                      const isCustomizable =
                        product.variants.length > 0 ||
                        product.addonGroups.length > 0;
                      return (
                        <Card
                          key={product.id}
                          className="group flex flex-col overflow-hidden border-border/80 bg-card pt-0 transition-all hover:border-primary/40 hover:shadow-md"
                        >
                          <div className="relative aspect-16/10 w-full overflow-hidden bg-muted/40">
                            {coverUrl ? (
                              <Image
                                src={coverUrl}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-linear-to-br from-muted/60 via-accent/30 to-muted/40 text-muted-foreground">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background/80 text-primary/70 shadow-xs">
                                  <LuUtensils
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                  />
                                </span>
                                <span className="text-[11px] font-medium tracking-wide uppercase">
                                  Freshly Prepared
                                </span>
                              </div>
                            )}
                            {/* Floating Prep-time Pill */}
                            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/90 px-2.5 py-0.5 text-[11px] font-medium text-foreground backdrop-blur-xs">
                              <LuClock
                                className="h-3 w-3 text-primary"
                                aria-hidden="true"
                              />
                              ~{product.prepTimeMinutes} min
                            </span>
                          </div>
                          <CardHeader className="flex-1 space-y-1.5 pb-3">
                            <div className="flex items-start justify-between gap-2">
                              <CardTitle className="text-base leading-snug font-semibold text-foreground">
                                {product.name}
                              </CardTitle>
                              {isCustomizable && (
                                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                                  Options
                                </span>
                              )}
                            </div>
                            {product.description && (
                              <CardDescription className="line-clamp-2 text-xs leading-relaxed">
                                {product.description}
                              </CardDescription>
                            )}
                          </CardHeader>
                          <CardFooter className="flex items-center justify-between border-t bg-muted/15 px-6 py-3.5">
                            <div className="flex flex-col">
                              {isCustomizable && (
                                <span className="text-[10px] font-medium text-muted-foreground">
                                  Starts at
                                </span>
                              )}
                              <span className="font-mono text-base font-bold tabular-nums text-foreground">
                                {formatPHP(product.basePrice)}
                              </span>
                            </div>
                            <Button
                              size="sm"
                              onClick={() => openProductCustomizer(product)}
                              className="gap-1.5 rounded-full px-4"
                            >
                              <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                              {isCustomizable ? "Customize" : "Add"}
                            </Button>
                          </CardFooter>
                        </Card>
                      );
                    })}
                  </div>
                </section>
              ),
          )
        )}
      </div>

      <aside className="space-y-4">
        <Card className="sticky top-20 overflow-hidden border-border/80 shadow-sm">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <CardTitle className="flex items-center justify-between text-base">
              <span className="flex items-center gap-2">
                <LuShoppingBag
                  className="h-4 w-4 text-primary"
                  aria-hidden="true"
                />
                Your Cart
              </span>
              <div className="flex items-center gap-2">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    disabled={isCartMutating}
                    className="cursor-pointer text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
                  >
                    Clear
                  </button>
                )}
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-primary">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              </div>
            </CardTitle>
            <CardDescription className="text-xs">
              Final tax &amp; delivery fees are calculated server-side.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 pt-5">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed bg-muted/15 px-4 py-6 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <LuShoppingBag className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-foreground">
                  Your cart is empty
                </p>
                <p className="text-xs text-muted-foreground">
                  Select dishes from the menu to start your order.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {cart.map((item) => (
                  <li
                    key={item.key}
                    className="flex items-start justify-between gap-2 border-b pb-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <p className="font-medium text-foreground">
                        {item.productName}
                      </p>
                      {item.variantName && (
                        <p className="text-xs text-muted-foreground">
                          Variant: {item.variantName}
                        </p>
                      )}
                      {item.addonNames.length > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Add-ons: {item.addonNames.join(", ")}
                        </p>
                      )}
                      {item.specialInstructions && (
                        <p className="text-xs font-medium text-foreground/80">
                          Note: {item.specialInstructions}
                        </p>
                      )}
                      <p className="font-mono text-xs tabular-nums text-muted-foreground">
                        {formatPHP(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => updateCartItemQuantity(item.key, -1)}
                        aria-label={`Decrease quantity for ${item.productName}`}
                      >
                        <LuMinus className="h-3 w-3" aria-hidden="true" />
                      </Button>
                      <span className="w-6 text-center font-mono text-xs tabular-nums">
                        {item.quantity}
                      </span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() => updateCartItemQuantity(item.key, 1)}
                        aria-label={`Increase quantity for ${item.productName}`}
                      >
                        <LuPlus className="h-3 w-3" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => removeCartItem(item.key)}
                        aria-label={`Remove ${item.productName}`}
                      >
                        <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {cart.length > 0 && (
              <form
                onSubmit={handleSubmit(onCheckoutSubmit)}
                className="space-y-3 pt-2"
                noValidate
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span>Estimated Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatPHP(cartSubtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      Estimated Tax (VAT {taxRate}%
                      {taxInclusive ? " incl." : ""})
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatPHP(estimatedTax)}
                    </span>
                  </div>
                  {!taxInclusive && (
                    <div className="flex items-center justify-between border-t pt-1 text-sm font-semibold">
                      <span>Estimated Total</span>
                      <span className="font-mono tabular-nums">
                        {formatPHP(estimatedTotal)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-fulfillment">
                    Fulfillment <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="fulfillmentType"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) =>
                          val &&
                          field.onChange(
                            val as "PICKUP" | "DELIVERY" | "DINE_IN",
                          )
                        }
                      >
                        <SelectTrigger id="checkout-fulfillment" className="w-full">
                          <SelectValue placeholder="Fulfillment">
                            {field.value === "PICKUP"
                              ? "Pickup"
                              : field.value === "DELIVERY"
                                ? "Delivery"
                                : "Dine-in"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PICKUP">Pickup</SelectItem>
                          <SelectItem value="DELIVERY">Delivery</SelectItem>
                          <SelectItem value="DINE_IN">Dine-in</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                {fulfillmentType === "DINE_IN" && (
                  <div className="space-y-1">
                    <Label htmlFor="checkout-table">
                      Table <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Controller
                      control={control}
                      name="diningSessionId"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(val) => field.onChange(val ?? "")}
                        >
                          <SelectTrigger
                            id="checkout-table"
                            className="w-full"
                            aria-invalid={Boolean(errors.diningSessionId)}
                            aria-describedby={
                              errors.diningSessionId
                                ? "checkout-table-error"
                                : undefined
                            }
                          >
                            <SelectValue placeholder="Select your table">
                              {openSessions.find(
                                (s) => String(s.id) === field.value,
                              )
                                ? `Table ${openSessions.find((s) => String(s.id) === field.value)!.tableNumber}`
                                : "Select your table"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {openSessions.length === 0 ? (
                              <SelectItem value="" disabled>
                                No open tables — ask staff to open your table
                              </SelectItem>
                            ) : (
                              openSessions.map((s) => (
                                <SelectItem key={s.id} value={String(s.id)}>
                                  Table {s.tableNumber}
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.diningSessionId && (
                      <p
                        id="checkout-table-error"
                        className="text-xs text-destructive"
                      >
                        {errors.diningSessionId.message}
                      </p>
                    )}
                  </div>
                )}

                {fulfillmentType === "DELIVERY" && (
                  <div className="space-y-2.5">
                    {savedAddresses.length > 0 && (
                      <div className="space-y-1">
                        <Label htmlFor="checkout-address">Saved Address</Label>
                        <Controller
                          control={control}
                          name="addressId"
                          render={({ field }) => (
                            <Select
                              value={field.value || "__custom__"}
                              onValueChange={(val) =>
                                field.onChange(
                                  val === "__custom__" ? "" : (val ?? ""),
                                )
                              }
                            >
                              <SelectTrigger id="checkout-address" className="w-full">
                                <SelectValue placeholder="Select address">
                                  {field.value
                                    ? (() => {
                                        const found = savedAddresses.find(
                                          (a) => String(a.id) === field.value,
                                        );
                                        return found
                                          ? `${found.label} — ${found.summary}`
                                          : "Select address";
                                      })()
                                    : "Enter another address"}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                {savedAddresses.map((a) => (
                                  <SelectItem key={a.id} value={String(a.id)}>
                                    {a.label} — {a.summary}
                                  </SelectItem>
                                ))}
                                <SelectItem value="__custom__">
                                  Enter another address
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>
                    )}
                    {!addressId && (
                      <div className="space-y-1">
                        <Label htmlFor="checkout-address-text">
                          Delivery Address <span className="text-destructive" aria-hidden="true">*</span>
                        </Label>
                        <Input
                          id="checkout-address-text"
                          placeholder="Street, Barangay, City"
                          aria-invalid={Boolean(errors.deliveryAddressText)}
                          aria-describedby={
                            errors.deliveryAddressText
                              ? "checkout-address-text-error"
                              : undefined
                          }
                          {...register("deliveryAddressText")}
                        />
                        {errors.deliveryAddressText && (
                          <p
                            id="checkout-address-text-error"
                            className="text-xs text-destructive"
                          >
                            {errors.deliveryAddressText.message}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="rounded-lg border bg-muted/15 p-2.5">
                      <div className="flex items-start justify-between gap-2 text-xs">
                        <div className="flex items-start gap-1.5 text-muted-foreground">
                          <LuMapPin
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="font-medium text-foreground">
                              {selectedSavedAddress
                                ? selectedSavedAddress.label
                                : "Delivery Location"}
                            </p>
                            {selectedSavedAddress ? (
                              <p className="text-[11px] text-muted-foreground">
                                {selectedSavedAddress.summary}
                              </p>
                            ) : (
                              <p className="text-[11px] text-muted-foreground">
                                Enter a delivery address above or manage your saved addresses.
                              </p>
                            )}
                          </div>
                        </div>
                        {isSignedIn && (
                          <Link
                            href="/customer/profile"
                            className="shrink-0 text-[11px] font-medium text-primary hover:underline"
                          >
                            Manage
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-payment">
                    Payment Method <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Controller
                    control={control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) =>
                          val &&
                          field.onChange(val as "CASH" | "ONLINE_PLACEHOLDER")
                        }
                      >
                        <SelectTrigger id="checkout-payment" className="w-full">
                          <SelectValue placeholder="Payment Method">
                            {field.value === "ONLINE_PLACEHOLDER"
                              ? "Online Payment (Simulated)"
                              : "Cash on Pickup / Delivery"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CASH">
                            Cash on Pickup / Delivery
                          </SelectItem>
                          <SelectItem value="ONLINE_PLACEHOLDER">
                            Online Payment (Simulated)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-notes">Order Notes</Label>
                  <Textarea
                    id="checkout-notes"
                    placeholder="Cutlery, gate code, etc."
                    aria-invalid={Boolean(errors.notes)}
                    aria-describedby={
                      errors.notes ? "checkout-notes-error" : undefined
                    }
                    {...register("notes")}
                  />
                  {errors.notes && (
                    <p
                      id="checkout-notes-error"
                      className="text-xs text-destructive"
                    >
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                {isSignedIn ? (
                  <Button type="submit" className="w-full" disabled={isPending}>
                    {isPending ? "Placing Order..." : "Place Order"}
                  </Button>
                ) : (
                  <Link
                    href={ROUTES.AUTH.SIGN_IN}
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Sign in to Checkout
                  </Link>
                )}
              </form>
            )}
          </CardContent>
        </Card>
      </aside>

      <Dialog
        open={selectedProduct !== null}
        onOpenChange={(open) => !open && setSelectedProduct(null)}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          {selectedProduct && (() => {
            const galleryUrls =
              selectedProduct.images.length > 0
                ? selectedProduct.images.map((img) => img.imageUrl)
                : selectedProduct.imageUrl
                  ? [selectedProduct.imageUrl]
                  : [];
            const activeUrl =
              galleryUrls[activeImageIndex] ?? galleryUrls[0] ?? null;

            const selectedVariant = selectedProduct.variants.find(
              (v) => String(v.id) === selectedVariantId,
            );
            const allProductAddons = selectedProduct.addonGroups.flatMap(
              (g) => g.addons,
            );
            const selectedAddonsTotal = allProductAddons
              .filter((a) => selectedAddonIds.includes(a.id))
              .reduce((sum, a) => sum + a.price, 0);
            const liveUnitPrice =
              selectedProduct.basePrice +
              (selectedVariant?.priceDelta ?? 0) +
              selectedAddonsTotal;
            const liveLineTotal = roundMoney(liveUnitPrice * customQty);

            return (
              <>
                <DialogHeader className="sr-only">
                  <DialogTitle>{selectedProduct.name}</DialogTitle>
                  <DialogDescription>
                    Customize {selectedProduct.name} starting at{" "}
                    {formatPHP(selectedProduct.basePrice)}
                  </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto">
                  {/* Hero Header */}
                  {activeUrl ? (
                    <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
                      <Image
                        src={activeUrl}
                        alt={`${selectedProduct.name} photo ${activeImageIndex + 1}`}
                        fill
                        sizes="(max-width: 640px) 100vw, 672px"
                        className="object-cover"
                      />
                      <div
                        className="absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-background/95 via-background/60 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 px-6 pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-background/90 px-2.5 py-0.5 text-xs font-medium text-foreground backdrop-blur-xs">
                              <LuClock className="h-3 w-3 text-primary" />~
                              {selectedProduct.prepTimeMinutes} min
                            </span>
                            <span className="inline-flex items-center rounded-full border border-border/60 bg-background/90 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-foreground backdrop-blur-xs">
                              From {formatPHP(selectedProduct.basePrice)}
                            </span>
                          </div>
                          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                            {selectedProduct.name}
                          </h2>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="border-b bg-muted/20 px-6 pt-6 pb-4">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <LuUtensils className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h2 className="text-xl font-bold tracking-tight text-foreground">
                            {selectedProduct.name}
                          </h2>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                              <LuClock className="h-3 w-3 text-primary" />~
                              {selectedProduct.prepTimeMinutes} min
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                              From {formatPHP(selectedProduct.basePrice)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Gallery Thumbnails */}
                  {galleryUrls.length > 1 && (
                    <div
                      className="flex gap-2 overflow-x-auto border-b bg-muted/10 px-6 py-3"
                      role="group"
                      aria-label={`${selectedProduct.name} gallery thumbnails`}
                    >
                      {galleryUrls.map((url, idx) => {
                        const isSelected = idx === activeImageIndex;
                        return (
                          <button
                            key={`${url}-${idx}`}
                            type="button"
                            onClick={() => setActiveImageIndex(idx)}
                            aria-label={`View photo ${idx + 1} of ${galleryUrls.length}`}
                            aria-pressed={isSelected}
                            className={`relative h-14 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-muted transition-all ${
                              isSelected
                                ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                                : "opacity-70 hover:opacity-100"
                            }`}
                          >
                            <Image
                              src={url}
                              alt={`${selectedProduct.name} thumbnail ${idx + 1}`}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-6 px-6 py-5">
                    {selectedProduct.description && (
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {selectedProduct.description}
                      </p>
                    )}

                    {/* Variant Cards */}
                    {selectedProduct.variants.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span
                            id="custom-variant-label"
                            className="text-sm font-semibold text-foreground"
                          >
                            Choose Variant
                          </span>
                          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                            Required
                          </span>
                        </div>
                        <div
                          role="radiogroup"
                          aria-labelledby="custom-variant-label"
                          className="grid gap-2 sm:grid-cols-2"
                        >
                          {selectedProduct.variants.map((v) => {
                            const isSelected = String(v.id) === selectedVariantId;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                onClick={() => setSelectedVariantId(String(v.id))}
                                className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
                                  isSelected
                                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/30"
                                }`}
                              >
                                <div className="flex min-w-0 items-center gap-2.5">
                                  <span
                                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                      isSelected
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-muted-foreground/40 bg-background"
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {isSelected && (
                                      <LuCheck className="h-3 w-3 stroke-[2.5]" />
                                    )}
                                  </span>
                                  <span className="truncate text-sm font-medium text-foreground">
                                    {v.name}
                                  </span>
                                </div>
                                <span
                                  className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-xs tabular-nums ${
                                    isSelected
                                      ? "bg-primary/10 font-semibold text-primary"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {v.priceDelta === 0
                                    ? "Included"
                                    : v.priceDelta > 0
                                      ? `+${formatPHP(v.priceDelta)}`
                                      : formatPHP(v.priceDelta)}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Add-on Groups */}
                    {selectedProduct.addonGroups.map((group) => {
                      const limitLabel =
                        group.maxSelect > 0
                          ? group.minSelect > 0 && group.minSelect !== group.maxSelect
                            ? `Choose ${group.minSelect}–${group.maxSelect}`
                            : `Up to ${group.maxSelect}`
                          : group.minSelect > 0
                            ? `Min ${group.minSelect}`
                            : null;

                      return (
                        <div key={group.id} className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-foreground">
                                {group.name}
                              </span>
                              {limitLabel && (
                                <span className="text-xs text-muted-foreground">
                                  {limitLabel}
                                </span>
                              )}
                            </div>
                            <span
                              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                group.isRequired
                                  ? "bg-primary/10 text-primary"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {group.isRequired ? "Required" : "Optional"}
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {group.addons.map((addon) => {
                              const isChecked = selectedAddonIds.includes(addon.id);
                              return (
                                <label
                                  key={addon.id}
                                  htmlFor={`addon-${addon.id}`}
                                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors ${
                                    isChecked
                                      ? "border-primary/60 bg-primary/5"
                                      : "border-border bg-card hover:border-primary/30 hover:bg-muted/30"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5">
                                    <Checkbox
                                      id={`addon-${addon.id}`}
                                      checked={isChecked}
                                      onCheckedChange={() => toggleAddon(addon.id)}
                                    />
                                    <span className="font-medium text-foreground">
                                      {addon.name}
                                    </span>
                                  </div>
                                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                                    +{formatPHP(addon.price)}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* Special Instructions */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label
                          htmlFor="custom-notes"
                          className="text-sm font-semibold text-foreground"
                        >
                          Special Instructions
                        </Label>
                        <span className="text-[11px] text-muted-foreground">
                          Optional
                        </span>
                      </div>
                      <Textarea
                        id="custom-notes"
                        rows={2}
                        value={customNotes}
                        onChange={(e) => setCustomNotes(e.target.value)}
                        placeholder="No onions, less spicy, extra sauce on the side..."
                        className="min-h-16 resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Sticky Action Footer */}
                <DialogFooter className="mx-0 mb-0 flex-row items-center justify-between gap-3 border-t bg-muted/20 px-6 py-4 sm:justify-between">
                  <div
                    className="inline-flex items-center rounded-lg border bg-background p-0.5 shadow-xs"
                    role="group"
                    aria-label="Quantity selector"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-md"
                      onClick={() => setCustomQty((q) => Math.max(1, q - 1))}
                      disabled={customQty <= 1}
                      aria-label="Decrease quantity"
                    >
                      <LuMinus className="h-3.5 w-3.5" />
                    </Button>
                    <span
                      className="w-8 text-center font-mono text-sm font-semibold tabular-nums"
                      aria-live="polite"
                    >
                      {customQty}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-md"
                      onClick={() => setCustomQty((q) => Math.min(99, q + 1))}
                      disabled={customQty >= 99}
                      aria-label="Increase quantity"
                    >
                      <LuPlus className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <Button
                    type="button"
                    className="flex-1 gap-2 sm:flex-none sm:px-6"
                    onClick={addProductToCart}
                  >
                    <LuShoppingBag className="h-4 w-4" />
                    <span>Add to Cart</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatPHP(liveLineTotal)}
                    </span>
                  </Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
