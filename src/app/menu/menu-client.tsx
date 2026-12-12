"use client";

import { useMemo, useState, useTransition } from "react";
import { LuMinus, LuPlus, LuSearch, LuShoppingBag } from "react-icons/lu";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { placeOrderAction } from "./actions";

interface MenuItemDTO {
  id: number;
  name: string;
  description: string;
  priceCents: number;
  available: boolean;
}

interface CategoryDTO {
  id: number;
  name: string;
  items: MenuItemDTO[];
}

interface TableDTO {
  number: number;
  label: string;
}

export function MenuClient({
  categories,
  tables,
  initialTableNumber,
}: {
  categories: CategoryDTO[];
  tables: TableDTO[];
  initialTableNumber: number;
}) {
  const [tableNumber, setTableNumber] = useState<number>(initialTableNumber);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | "all">(
    "all"
  );
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<number, number>>({});
  const [customerNote, setCustomerNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const allItems = useMemo(
    () => categories.flatMap((c) => c.items),
    [categories]
  );

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories
      .filter((c) => selectedCategoryId === "all" || c.id === selectedCategoryId)
      .map((c) => ({
        ...c,
        items: c.items.filter(
          (item) =>
            !q ||
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q)
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [categories, selectedCategoryId, search]);

  const cartEntries = useMemo(() => {
    const itemMap = new Map(allItems.map((i) => [i.id, i]));
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({
        item: itemMap.get(Number(id)),
        quantity: qty,
      }))
      .filter(
        (entry): entry is { item: MenuItemDTO; quantity: number } =>
          Boolean(entry.item)
      );
  }, [cart, allItems]);

  const totalCents = cartEntries.reduce(
    (sum, e) => sum + e.item.priceCents * e.quantity,
    0
  );
  const totalCount = cartEntries.reduce((sum, e) => sum + e.quantity, 0);

  function updateQty(itemId: number, delta: number) {
    setCart((prev) => {
      const next = Math.max(0, (prev[itemId] ?? 0) + delta);
      return { ...prev, [itemId]: next };
    });
  }

  function handleSubmitOrder() {
    if (cartEntries.length === 0) return;
    setError(null);
    startTransition(async () => {
      const res = await placeOrderAction({
        tableNumber,
        customerNote,
        items: cartEntries.map((e) => ({
          menuItemId: e.item.id,
          quantity: e.quantity,
        })),
      });
      if (res?.error) {
        setError(res.error);
      }
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-36">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-950">Menu</h1>
          <p className="text-sm text-neutral-600">
            Order from your phone and pay at the counter.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Label htmlFor="table-select" className="text-xs text-neutral-600">
            Table
          </Label>
          <select
            id="table-select"
            value={tableNumber}
            onChange={(e) => setTableNumber(Number(e.target.value))}
            className="h-9 rounded-md border border-neutral-300 bg-white px-2.5 text-sm font-medium text-neutral-900"
          >
            {tables.map((t) => (
              <option key={t.number} value={t.number}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <LuSearch
            className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-neutral-400"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu..."
            aria-label="Search menu"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={selectedCategoryId === "all" ? "default" : "outline"}
            onClick={() => setSelectedCategoryId("all")}
          >
            All
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              type="button"
              size="sm"
              variant={selectedCategoryId === cat.id ? "default" : "outline"}
              onClick={() => setSelectedCategoryId(cat.id)}
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <p className="py-8 text-center text-sm text-neutral-500">
          No menu items found.
        </p>
      ) : (
        <div className="space-y-6">
          {filteredCategories.map((category) => (
            <section key={category.id} className="space-y-3">
              <h2 className="text-lg font-semibold text-neutral-900">
                {category.name}
              </h2>
              <div className="space-y-3">
                {category.items.map((item) => {
                  const qty = cart[item.id] ?? 0;
                  return (
                    <Card key={item.id}>
                      <CardContent className="flex items-center justify-between gap-4 p-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-neutral-950">
                              {item.name}
                            </span>
                            {!item.available && (
                              <Badge variant="secondary">Sold Out</Badge>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-xs text-neutral-600">
                              {item.description}
                            </p>
                          )}
                          <p className="text-sm font-semibold text-neutral-900">
                            {formatPrice(item.priceCents)}
                          </p>
                        </div>

                        {item.available && (
                          <div className="flex items-center gap-2">
                            {qty > 0 ? (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  aria-label={`Remove one ${item.name}`}
                                  onClick={() => updateQty(item.id, -1)}
                                >
                                  <LuMinus className="h-4 w-4" aria-hidden="true" />
                                </Button>
                                <span className="w-6 text-center text-sm font-semibold">
                                  {qty}
                                </span>
                                <Button
                                  type="button"
                                  size="icon"
                                  aria-label={`Add one ${item.name}`}
                                  onClick={() => updateQty(item.id, 1)}
                                >
                                  <LuPlus className="h-4 w-4" aria-hidden="true" />
                                </Button>
                              </>
                            ) : (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => updateQty(item.id, 1)}
                                aria-label={`Add ${item.name} to cart`}
                              >
                                <LuPlus className="h-4 w-4" aria-hidden="true" />
                                Add
                              </Button>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {totalCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 border-t border-neutral-200 bg-white/95 p-4 shadow-lg backdrop-blur">
          <div className="mx-auto max-w-2xl space-y-3">
            {error && (
              <p className="text-sm font-medium text-red-600">{error}</p>
            )}
            <Input
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Optional note (e.g., less ice, no onions)"
              aria-label="Order note"
            />
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm">
                <LuShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="font-medium">
                  {totalCount} {totalCount === 1 ? "item" : "items"}
                </span>
                <span className="text-neutral-400">•</span>
                <span className="font-bold text-neutral-950">
                  {formatPrice(totalCents)}
                </span>
              </div>
              <Button
                type="button"
                size="lg"
                disabled={isPending}
                onClick={handleSubmitOrder}
              >
                {isPending ? "Placing Order..." : "Place Order (Pay at Counter)"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
