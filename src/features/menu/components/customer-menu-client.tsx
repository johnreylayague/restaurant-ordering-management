"use client";

import { useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  checkoutFormSchema,
  type CheckoutFormValues,
} from "@/features/menu/schemas/menu.schema";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuMinus,
  LuPlus,
  LuShoppingBag,
  LuTrash2,
  LuUtensils,
} from "react-icons/lu";
import { toast } from "sonner";
import { placeCustomerOrderAction } from "@/features/orders/actions/order.actions";
import { ROUTES } from "@/lib/constants/routes";
import { Button, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
}

export interface OpenTableSessionOption {
  id: number;
  tableNumber: string;
}

interface CartItem {
  key: string;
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

interface CustomerMenuClientProps {
  categories: CustomerMenuCategory[];
  hasActiveFilters?: boolean;
  isSignedIn: boolean;
  savedAddresses: SavedAddressOption[];
  openSessions: OpenTableSessionOption[];
}

export function CustomerMenuClient({
  categories,
  hasActiveFilters = false,
  isSignedIn,
  savedAddresses,
  openSessions,
}: CustomerMenuClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [cart, setCart] = useState<CartItem[]>([]);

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

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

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
    const variant = selectedProduct.variants.find(
      (v) => String(v.id) === selectedVariantId,
    );
    const allAddons = selectedProduct.addonGroups.flatMap((g) => g.addons);
    const chosenAddons = allAddons.filter((a) =>
      selectedAddonIds.includes(a.id),
    );
    const unitPrice =
      selectedProduct.basePrice +
      (variant?.priceDelta ?? 0) +
      chosenAddons.reduce((s, a) => s + a.price, 0);

    const key = [
      selectedProduct.id,
      variant?.id ?? "none",
      [...selectedAddonIds].sort().join(","),
      customNotes.trim(),
    ].join("|");

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + customQty } : i,
        );
      }
      return [
        ...prev,
        {
          key,
          productId: selectedProduct.id,
          productName: selectedProduct.name,
          variantId: variant?.id ?? null,
          variantName: variant?.name ?? null,
          addonIds: chosenAddons.map((a) => a.id),
          addonNames: chosenAddons.map((a) => a.name),
          unitPrice,
          quantity: customQty,
          specialInstructions: customNotes.trim(),
        },
      ];
    });

    toast.success(`Added ${selectedProduct.name} to cart`);
    setSelectedProduct(null);
  }

  function updateCartItemQuantity(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeCartItem(key: string) {
    setCart((prev) => prev.filter((item) => item.key !== key));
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
                <section key={category.id} className="space-y-3">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">
                      {category.name}
                    </h2>
                    {category.description && (
                      <p className="text-sm text-muted-foreground">
                        {category.description}
                      </p>
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {category.products.map((product) => {
                      const coverUrl =
                        product.images[0]?.imageUrl ?? product.imageUrl;
                      return (
                        <Card
                          key={product.id}
                          className="flex flex-col overflow-hidden pt-0"
                        >
                          <div className="relative aspect-16/10 w-full bg-muted">
                            {coverUrl ? (
                              <Image
                                src={coverUrl}
                                alt={product.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                <LuUtensils
                                  className="h-8 w-8 opacity-50"
                                  aria-hidden="true"
                                />
                              </div>
                            )}
                          </div>
                          <CardHeader className="pb-2">
                            <CardTitle className="text-base">
                              {product.name}
                            </CardTitle>
                            {product.description && (
                              <CardDescription className="line-clamp-2">
                                {product.description}
                              </CardDescription>
                            )}
                          </CardHeader>
                          <CardContent className="flex-1 text-xs text-muted-foreground">
                            Prep time: ~{product.prepTimeMinutes} mins
                          </CardContent>
                          <CardFooter className="flex items-center justify-between pt-2">
                            <span className="font-mono text-base font-semibold tabular-nums text-foreground">
                              {formatPHP(product.basePrice)}
                            </span>
                            <Button
                              size="sm"
                              onClick={() => openProductCustomizer(product)}
                            >
                              <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                              Add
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
        <Card className="sticky top-20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LuShoppingBag className="h-4 w-4" aria-hidden="true" />
              Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </CardTitle>
            <CardDescription>
              Final tax &amp; delivery fees are calculated server-side.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {cart.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Select dishes from the menu to start your order.
              </p>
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
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>Estimated Subtotal</span>
                  <span className="font-mono tabular-nums">
                    {formatPHP(cartSubtotal)}
                  </span>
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
                  <div className="space-y-2">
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
                  <Input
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

            return (
              <>
                <DialogHeader className="border-b bg-muted/20 px-6 py-4">
                  <DialogTitle>{selectedProduct.name}</DialogTitle>
                  <DialogDescription>
                    Base price{" "}
                    <span className="font-mono tabular-nums">
                      {formatPHP(selectedProduct.basePrice)}
                    </span>
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                  {/* Product gallery */}
                  {activeUrl && (
                    <div className="space-y-2.5">
                      <div className="relative aspect-16/10 w-full overflow-hidden rounded-lg border bg-muted">
                        <Image
                          src={activeUrl}
                          alt={`${selectedProduct.name} photo ${activeImageIndex + 1}`}
                          fill
                          sizes="(max-width: 640px) 100vw, 600px"
                          className="object-cover"
                        />
                      </div>
                      {galleryUrls.length > 1 && (
                        <div
                          className="flex gap-2 overflow-x-auto p-1"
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
                                className={`relative h-16 w-20 shrink-0 cursor-pointer overflow-hidden rounded-md border bg-muted transition-all ${
                                  isSelected
                                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                                    : "opacity-75 hover:opacity-100"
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
                    </div>
                  )}

                  {selectedProduct.description && (
                    <p className="text-sm text-muted-foreground">
                      {selectedProduct.description}
                    </p>
                  )}

                  {selectedProduct.variants.length > 0 && (
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-variant">Variant</Label>
                      <Select
                        value={selectedVariantId}
                        onValueChange={(val) => val && setSelectedVariantId(val)}
                      >
                        <SelectTrigger id="custom-variant" className="w-full">
                          <SelectValue placeholder="Select variant">
                            {(() => {
                              const v = selectedProduct.variants.find(
                                (item) => String(item.id) === selectedVariantId,
                              );
                              return v
                                ? `${v.name} (${v.priceDelta >= 0 ? `+${formatPHP(v.priceDelta)}` : formatPHP(v.priceDelta)})`
                                : "Select variant";
                            })()}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {selectedProduct.variants.map((v) => (
                            <SelectItem key={v.id} value={String(v.id)}>
                              {v.name} (
                              {v.priceDelta >= 0
                                ? `+${formatPHP(v.priceDelta)}`
                                : formatPHP(v.priceDelta)}
                              )
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {selectedProduct.addonGroups.map((group) => (
                    <div key={group.id} className="space-y-1.5">
                      <Label>{group.name}</Label>
                      <div className="space-y-1">
                        {group.addons.map((addon) => (
                          <div
                            key={addon.id}
                            className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <Checkbox
                                id={`addon-${addon.id}`}
                                checked={selectedAddonIds.includes(addon.id)}
                                onCheckedChange={() => toggleAddon(addon.id)}
                              />
                              <Label
                                htmlFor={`addon-${addon.id}`}
                                className="font-normal"
                              >
                                {addon.name}
                              </Label>
                            </div>
                            <span className="font-mono text-xs tabular-nums">
                              +{formatPHP(addon.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-qty">Quantity</Label>
                      <Input
                        id="custom-qty"
                        type="number"
                        min="1"
                        max="99"
                        value={customQty}
                        onChange={(e) =>
                          setCustomQty(Math.max(1, Number(e.target.value) || 1))
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-notes">Special Instructions</Label>
                      <Input
                        id="custom-notes"
                        value={customNotes}
                        onChange={(e) => setCustomNotes(e.target.value)}
                        placeholder="No onions, less spicy..."
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedProduct(null)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={addProductToCart}>Add to Cart</Button>
                </DialogFooter>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
