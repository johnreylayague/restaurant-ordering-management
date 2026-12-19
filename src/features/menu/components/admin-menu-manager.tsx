"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LuPlus, LuPower, LuUtensils } from "react-icons/lu";
import { toast } from "sonner";
import {
  createAddonAction,
  createAddonGroupAction,
  createCategoryAction,
  createProductAction,
  createVariantAction,
  toggleProductAvailabilityAction,
} from "@/features/menu/actions/menu.actions";
import { Button } from "@/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatPHP } from "@/lib/currency";

interface AdminCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  _count: { products: number };
}

interface AdminProduct {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  isAvailable: boolean;
  isFeatured: boolean;
  prepTimeMinutes: number;
  category: { id: number; name: string };
  variants: { id: number; name: string; priceDelta: number; isAvailable: boolean }[];
}

interface AdminAddonGroup {
  id: number;
  name: string;
  minSelect: number;
  maxSelect: number;
  isRequired: boolean;
  addons: { id: number; name: string; price: number; isAvailable: boolean }[];
}

interface AdminMenuManagerProps {
  categories: AdminCategory[];
  products: AdminProduct[];
  addonGroups: AdminAddonGroup[];
}

function formatCategorySlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminMenuManager({
  categories,
  products,
  addonGroups,
}: AdminMenuManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [catOpen, setCatOpen] = useState(false);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");

  const [prodOpen, setProdOpen] = useState(false);
  const [prodCategoryId, setProdCategoryId] = useState(
    categories[0]?.id ? String(categories[0].id) : "",
  );
  const [prodName, setProdName] = useState("");
  const [prodSlug, setProdSlug] = useState("");
  const [prodPrice, setProdPrice] = useState("0");
  const [prodPrep, setProdPrep] = useState("15");

  const [varOpen, setVarOpen] = useState(false);
  const [varProductId, setVarProductId] = useState(
    products[0]?.id ? String(products[0].id) : "",
  );
  const [varName, setVarName] = useState("");
  const [varPriceDelta, setVarPriceDelta] = useState("0");

  const [groupOpen, setGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupMin, setGroupMin] = useState("0");
  const [groupMax, setGroupMax] = useState("3");

  const [addonOpen, setAddonOpen] = useState(false);
  const [addonGroupId, setAddonGroupId] = useState(
    addonGroups[0]?.id ? String(addonGroups[0].id) : "",
  );
  const [addonName, setAddonName] = useState("");
  const [addonPrice, setAddonPrice] = useState("0");

  function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createCategoryAction({
          name: catName,
          slug: catSlug || formatCategorySlug(catName),
          description: catDesc || null,
          sortOrder: categories.length,
          isActive: true,
        });
        toast.success("Category created");
        setCatName("");
        setCatSlug("");
        setCatDesc("");
        setCatOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create category");
      }
    });
  }

  function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createProductAction({
          categoryId: Number(prodCategoryId || categories[0]?.id || 0),
          name: prodName,
          slug: prodSlug || formatCategorySlug(prodName),
          basePrice: Number(prodPrice),
          prepTimeMinutes: Number(prodPrep),
          isAvailable: true,
          isFeatured: false,
        });
        toast.success("Product created");
        setProdName("");
        setProdSlug("");
        setProdPrice("0");
        setProdOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create product");
      }
    });
  }

  function handleCreateVariant(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createVariantAction({
          productId: Number(varProductId || products[0]?.id || 0),
          name: varName,
          priceDelta: Number(varPriceDelta),
          isAvailable: true,
          sortOrder: 0,
        });
        toast.success("Variant created");
        setVarName("");
        setVarPriceDelta("0");
        setVarOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create variant");
      }
    });
  }

  function handleCreateAddonGroup(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createAddonGroupAction({
          name: groupName,
          minSelect: Number(groupMin),
          maxSelect: Number(groupMax),
          isRequired: Number(groupMin) > 0,
        });
        toast.success("Add-on group created");
        setGroupName("");
        setGroupOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create add-on group");
      }
    });
  }

  function handleCreateAddon(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createAddonAction({
          addonGroupId: Number(addonGroupId || addonGroups[0]?.id || 0),
          name: addonName,
          price: Number(addonPrice),
          isAvailable: true,
          sortOrder: 0,
        });
        toast.success("Add-on created");
        setAddonName("");
        setAddonPrice("0");
        setAddonOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create add-on");
      }
    });
  }

  function handleToggleAvailability(productId: number, current: boolean) {
    startTransition(async () => {
      try {
        const res = await toggleProductAvailabilityAction(productId, !current);
        if (!res.ok) {
          toast.error(res.error ?? "Failed to update availability");
          return;
        }
        toast.success(!current ? "Product marked available" : "Product marked unavailable");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update availability");
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Dialog open={catOpen} onOpenChange={setCatOpen}>
          <DialogTrigger render={<Button size="sm" variant="outline" />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Category
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Category</DialogTitle>
              <DialogDescription>Add a menu category for organizing dishes.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">
                  Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="cat-name"
                  required
                  value={catName}
                  onChange={(e) => {
                    setCatName(e.target.value);
                    setCatSlug(formatCategorySlug(e.target.value));
                  }}
                  placeholder="e.g., Silog Meals"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">
                  Slug <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="cat-slug"
                  required
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  placeholder="silog-meals"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-desc">Description</Label>
                <Input
                  id="cat-desc"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Optional short description"
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Saving..." : "Create Category"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={prodOpen} onOpenChange={setProdOpen}>
          <DialogTrigger render={<Button size="sm" disabled={categories.length === 0} />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Product
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Product</DialogTitle>
              <DialogDescription>Add a new dish or beverage to your menu.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="prod-cat">
                  Category <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Select
                  value={
                    prodCategoryId ||
                    (categories[0]?.id ? String(categories[0].id) : "")
                  }
                  onValueChange={(val) => val && setProdCategoryId(val)}
                >
                  <SelectTrigger id="prod-cat" className="w-full">
                    <SelectValue placeholder="Select category">
                      {categories.find(
                        (c) =>
                          String(c.id) ===
                          (prodCategoryId ||
                            (categories[0]?.id ? String(categories[0].id) : "")),
                      )?.name ?? "Select category"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-name">
                  Product Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="prod-name"
                  required
                  value={prodName}
                  onChange={(e) => {
                    setProdName(e.target.value);
                    setProdSlug(formatCategorySlug(e.target.value));
                  }}
                  placeholder="e.g., Pork Sisig"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-slug">
                  Slug <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="prod-slug"
                  required
                  value={prodSlug}
                  onChange={(e) => setProdSlug(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="prod-price">
                    Base Price (PHP) <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="prod-price"
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prod-prep">
                    Prep Time (mins) <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="prod-prep"
                    type="number"
                    min="1"
                    max="240"
                    required
                    value={prodPrep}
                    onChange={(e) => setProdPrep(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Saving..." : "Create Product"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={varOpen} onOpenChange={setVarOpen}>
          <DialogTrigger render={<Button size="sm" variant="outline" disabled={products.length === 0} />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Variant
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Product Variant</DialogTitle>
              <DialogDescription>Add a size or style option to an existing product.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateVariant} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="var-prod">
                  Product <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Select
                  value={
                    varProductId ||
                    (products[0]?.id ? String(products[0].id) : "")
                  }
                  onValueChange={(val) => val && setVarProductId(val)}
                >
                  <SelectTrigger id="var-prod" className="w-full">
                    <SelectValue placeholder="Select product">
                      {products.find(
                        (p) =>
                          String(p.id) ===
                          (varProductId ||
                            (products[0]?.id ? String(products[0].id) : "")),
                      )?.name ?? "Select product"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((p) => (
                      <SelectItem key={p.id} value={String(p.id)}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="var-name">
                  Variant Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="var-name"
                  required
                  value={varName}
                  onChange={(e) => setVarName(e.target.value)}
                  placeholder="e.g., Large"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="var-delta">
                  Price Delta (PHP) <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="var-delta"
                  type="number"
                  step="0.01"
                  required
                  value={varPriceDelta}
                  onChange={(e) => setVarPriceDelta(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Saving..." : "Create Variant"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={groupOpen} onOpenChange={setGroupOpen}>
          <DialogTrigger render={<Button size="sm" variant="outline" />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Add-on Group
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Add-on Group</DialogTitle>
              <DialogDescription>Group optional or required extras.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateAddonGroup} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="grp-name">
                  Group Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="grp-name"
                  required
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g., Extra Toppings"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="grp-min">Min Select</Label>
                  <Input
                    id="grp-min"
                    type="number"
                    min="0"
                    value={groupMin}
                    onChange={(e) => setGroupMin(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="grp-max">Max Select</Label>
                  <Input
                    id="grp-max"
                    type="number"
                    min="1"
                    value={groupMax}
                    onChange={(e) => setGroupMax(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Saving..." : "Create Group"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={addonOpen} onOpenChange={setAddonOpen}>
          <DialogTrigger render={<Button size="sm" variant="outline" disabled={addonGroups.length === 0} />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Add-on
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Add-on</DialogTitle>
              <DialogDescription>Add an item inside an add-on group.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateAddon} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="addon-grp">
                  Add-on Group <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Select
                  value={
                    addonGroupId ||
                    (addonGroups[0]?.id ? String(addonGroups[0].id) : "")
                  }
                  onValueChange={(val) => val && setAddonGroupId(val)}
                >
                  <SelectTrigger id="addon-grp" className="w-full">
                    <SelectValue placeholder="Select add-on group">
                      {addonGroups.find(
                        (g) =>
                          String(g.id) ===
                          (addonGroupId ||
                            (addonGroups[0]?.id
                              ? String(addonGroups[0].id)
                              : "")),
                      )?.name ?? "Select add-on group"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {addonGroups.map((g) => (
                      <SelectItem key={g.id} value={String(g.id)}>
                        {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="addon-name">
                  Add-on Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addon-name"
                  required
                  value={addonName}
                  onChange={(e) => setAddonName(e.target.value)}
                  placeholder="e.g., Extra Egg"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="addon-price">
                  Price (PHP) <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addon-price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={addonPrice}
                  onChange={(e) => setAddonPrice(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isPending}>
                  {isPending ? "Saving..." : "Create Add-on"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products">Products ({products.length})</TabsTrigger>
          <TabsTrigger value="categories">Categories ({categories.length})</TabsTrigger>
          <TabsTrigger value="addons">Add-on Groups ({addonGroups.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Products</CardTitle>
              <CardDescription>
                All menu items with PHP pricing, variants, and availability toggles.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {products.length === 0 ? (
                <EmptyState
                  icon={<LuUtensils className="h-6 w-6" />}
                  title="No menu items yet"
                  description="Create a category and product above to populate your menu."
                />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Base Price</TableHead>
                      <TableHead>Variants</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.category.name}</TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {formatPHP(product.basePrice)}
                        </TableCell>
                        <TableCell>{product.variants.length}</TableCell>
                        <TableCell>
                          <StatusBadge
                            status={product.isAvailable ? "success" : "danger"}
                            label={product.isAvailable ? "Available" : "Unavailable"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() =>
                              handleToggleAvailability(product.id, product.isAvailable)
                            }
                            aria-label={`Toggle availability for ${product.name}`}
                          >
                            <LuPower className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                            {product.isAvailable ? "Disable" : "Enable"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Categories</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.map((cat) => (
                    <TableRow key={cat.id}>
                      <TableCell className="font-medium">{cat.name}</TableCell>
                      <TableCell className="font-mono text-xs">{cat.slug}</TableCell>
                      <TableCell>{cat._count.products}</TableCell>
                      <TableCell>
                        <StatusBadge
                          status={cat.isActive ? "success" : "danger"}
                          label={cat.isActive ? "Active" : "Inactive"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Add-on Groups</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {addonGroups.length === 0 ? (
                <p className="text-sm text-muted-foreground">No add-on groups yet.</p>
              ) : (
                addonGroups.map((group) => (
                  <div key={group.id} className="rounded-lg border p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{group.name}</p>
                      <span className="text-xs text-muted-foreground">
                        Select {group.minSelect}–{group.maxSelect}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.addons.map((a) => (
                        <span
                          key={a.id}
                          className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium"
                        >
                          {a.name} (+{formatPHP(a.price)})
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
