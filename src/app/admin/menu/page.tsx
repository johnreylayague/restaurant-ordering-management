import { LuPlus, LuTrash2 } from "react-icons/lu";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createCategoryAction,
  createMenuItemAction,
  deleteMenuItemAction,
  toggleMenuItemAvailabilityAction,
} from "./actions";

export default async function AdminMenuPage() {
  await requireAdmin();

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      items: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-neutral-950">Menu Management</h1>
        <p className="text-sm text-neutral-600">
          Add categories, create menu items, and toggle stock availability.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Category</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createCategoryAction} className="flex gap-2">
              <Input
                name="name"
                placeholder="e.g., Desserts"
                aria-label="Category name"
                required
              />
              <Button type="submit">
                <LuPlus className="h-4 w-4" aria-hidden="true" />
                Add
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Menu Item</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createMenuItemAction} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="item-name">Item Name</Label>
                  <Input
                    id="item-name"
                    name="name"
                    placeholder="e.g., Iced Americano"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="item-price">Price (USD)</Label>
                  <Input
                    id="item-price"
                    name="price"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="4.50"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="item-category">Category</Label>
                  <select
                    id="item-category"
                    name="categoryId"
                    required
                    className="flex h-10 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="item-desc">Description</Label>
                  <Input
                    id="item-desc"
                    name="description"
                    placeholder="Short description"
                  />
                </div>
              </div>

              <Button type="submit" disabled={categories.length === 0}>
                <LuPlus className="h-4 w-4" aria-hidden="true" />
                Add Item
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        {categories.map((category) => (
          <Card key={category.id}>
            <CardHeader>
              <CardTitle className="text-lg">{category.name}</CardTitle>
            </CardHeader>
            <CardContent>
              {category.items.length === 0 ? (
                <p className="text-sm text-neutral-500">
                  No items in this category yet.
                </p>
              ) : (
                <ul className="divide-y divide-neutral-200">
                  {category.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-neutral-900">
                            {item.name}
                          </span>
                          <Badge
                            variant={item.available ? "success" : "secondary"}
                          >
                            {item.available ? "Available" : "Sold Out"}
                          </Badge>
                        </div>
                        {item.description && (
                          <p className="text-xs text-neutral-500">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="mr-2 font-semibold text-neutral-900">
                          {formatPrice(item.priceCents)}
                        </span>
                        <form action={toggleMenuItemAvailabilityAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <Button variant="outline" size="sm" type="submit">
                            {item.available ? "Mark Sold Out" : "Mark Available"}
                          </Button>
                        </form>
                        <form action={deleteMenuItemAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <Button
                            variant="ghost"
                            size="icon"
                            type="submit"
                            aria-label={`Delete ${item.name}`}
                          >
                            <LuTrash2
                              className="h-4 w-4 text-red-600"
                              aria-hidden="true"
                            />
                          </Button>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
