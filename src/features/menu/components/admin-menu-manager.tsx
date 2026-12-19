"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LuPencil, LuPlus, LuPower, LuUtensils } from "react-icons/lu";
import { toast } from "sonner";
import {
  createAddonAction,
  createAddonGroupAction,
  createCategoryAction,
  createProductAction,
  createVariantAction,
  toggleProductAvailabilityAction,
  updateProductAction,
} from "@/features/menu/actions/menu.actions";
import {
  MenuImageUploader,
  revokePendingImageUrls,
  uploadMenuImagesToCloudinary,
  type PendingMenuImage,
  type PrimaryImageSelection,
  type SavedMenuImage,
} from "@/features/menu/components/menu-image-uploader";
import { Button } from "@/components/ui/button";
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
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  isAvailable: boolean;
  isFeatured: boolean;
  prepTimeMinutes: number;
  category: { id: number; name: string };
  images: (SavedMenuImage & { sortOrder: number })[];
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
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("0");
  const [prodPrep, setProdPrep] = useState("15");
  const [prodPendingImages, setProdPendingImages] = useState<PendingMenuImage[]>([]);
  const [prodPrimary, setProdPrimary] = useState<PrimaryImageSelection>(null);
  const [prodUploadStatus, setProdUploadStatus] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editName, setEditName] = useState("");
  const [editSlug, setEditSlug] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("0");
  const [editPrep, setEditPrep] = useState("15");
  const [editIsAvailable, setEditIsAvailable] = useState(true);
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editSavedImages, setEditSavedImages] = useState<SavedMenuImage[]>([]);
  const [editRemovedImageIds, setEditRemovedImageIds] = useState<number[]>([]);
  const [editPendingImages, setEditPendingImages] = useState<PendingMenuImage[]>([]);
  const [editPrimary, setEditPrimary] = useState<PrimaryImageSelection>(null);
  const [editUploadStatus, setEditUploadStatus] = useState<string | null>(null);

  const prodPendingRef = useRef<PendingMenuImage[]>([]);
  const editPendingRef = useRef<PendingMenuImage[]>([]);

  useEffect(() => {
    prodPendingRef.current = prodPendingImages;
  }, [prodPendingImages]);

  useEffect(() => {
    editPendingRef.current = editPendingImages;
  }, [editPendingImages]);

  useEffect(() => {
    return () => {
      revokePendingImageUrls(prodPendingRef.current);
      revokePendingImageUrls(editPendingRef.current);
    };
  }, []);

  function resetCreateProductImages() {
    revokePendingImageUrls(prodPendingImages);
    setProdPendingImages([]);
    setProdPrimary(null);
    setProdUploadStatus(null);
  }

  function handleProdOpenChange(open: boolean) {
    setProdOpen(open);
    if (!open) {
      resetCreateProductImages();
    }
  }

  function handleAddCreatePending(items: PendingMenuImage[]) {
    setProdPendingImages((prev) => {
      const next = [...prev, ...items];
      if (!prodPrimary && next.length > 0) {
        setProdPrimary({ kind: "pending", tempId: next[0].tempId });
      }
      return next;
    });
  }

  function handleRemoveCreatePending(tempId: string) {
    setProdPendingImages((prev) => {
      const target = prev.find((img) => img.tempId === tempId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((img) => img.tempId !== tempId);
      if (prodPrimary?.kind === "pending" && prodPrimary.tempId === tempId) {
        setProdPrimary(
          next.length > 0 ? { kind: "pending", tempId: next[0].tempId } : null,
        );
      }
      return next;
    });
  }

  function openEditProductDialog(product: AdminProduct) {
    revokePendingImageUrls(editPendingImages);
    setEditingProduct(product);
    setEditCategoryId(String(product.category.id));
    setEditName(product.name);
    setEditSlug(product.slug);
    setEditDesc(product.description ?? "");
    setEditPrice(String(product.basePrice));
    setEditPrep(String(product.prepTimeMinutes));
    setEditIsAvailable(product.isAvailable);
    setEditIsFeatured(product.isFeatured);
    setEditSavedImages(product.images);
    setEditRemovedImageIds([]);
    setEditPendingImages([]);
    setEditUploadStatus(null);
    const primarySaved =
      product.images.find((img) => img.isPrimary) ?? product.images[0] ?? null;
    setEditPrimary(
      primarySaved ? { kind: "saved", id: primarySaved.id } : null,
    );
  }

  function closeEditProductDialog() {
    revokePendingImageUrls(editPendingImages);
    setEditPendingImages([]);
    setEditingProduct(null);
    setEditUploadStatus(null);
  }

  function handleAddEditPending(items: PendingMenuImage[]) {
    setEditPendingImages((prev) => {
      const next = [...prev, ...items];
      if (!editPrimary && editSavedImages.length === 0 && next.length > 0) {
        setEditPrimary({ kind: "pending", tempId: next[0].tempId });
      }
      return next;
    });
  }

  function handleRemoveEditSaved(id: number) {
    setEditSavedImages((prev) => {
      const nextSaved = prev.filter((img) => img.id !== id);
      setEditRemovedImageIds((removed) =>
        removed.includes(id) ? removed : [...removed, id],
      );
      if (editPrimary?.kind === "saved" && editPrimary.id === id) {
        if (nextSaved.length > 0) {
          setEditPrimary({ kind: "saved", id: nextSaved[0].id });
        } else if (editPendingImages.length > 0) {
          setEditPrimary({
            kind: "pending",
            tempId: editPendingImages[0].tempId,
          });
        } else {
          setEditPrimary(null);
        }
      }
      return nextSaved;
    });
  }

  function handleRemoveEditPending(tempId: string) {
    setEditPendingImages((prev) => {
      const target = prev.find((img) => img.tempId === tempId);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const nextPending = prev.filter((img) => img.tempId !== tempId);
      if (editPrimary?.kind === "pending" && editPrimary.tempId === tempId) {
        if (editSavedImages.length > 0) {
          setEditPrimary({ kind: "saved", id: editSavedImages[0].id });
        } else if (nextPending.length > 0) {
          setEditPrimary({
            kind: "pending",
            tempId: nextPending[0].tempId,
          });
        } else {
          setEditPrimary(null);
        }
      }
      return nextPending;
    });
  }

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
        let uploadedImages: {
          imageUrl: string;
          publicId: string;
          isPrimary: boolean;
        }[] = [];

        if (prodPendingImages.length > 0) {
          const uploaded = await uploadMenuImagesToCloudinary(
            prodPendingImages.map((img) => img.file),
            (current, total) =>
              setProdUploadStatus(`Uploading photo ${current} of ${total}...`),
          );
          const primaryTempId =
            prodPrimary?.kind === "pending"
              ? prodPrimary.tempId
              : prodPendingImages[0]?.tempId;
          uploadedImages = uploaded.map((u, idx) => ({
            imageUrl: u.imageUrl,
            publicId: u.publicId,
            isPrimary: prodPendingImages[idx]?.tempId === primaryTempId,
          }));
        }

        setProdUploadStatus("Saving product...");
        await createProductAction({
          categoryId: Number(prodCategoryId || categories[0]?.id || 0),
          name: prodName,
          slug: prodSlug || formatCategorySlug(prodName),
          description: prodDesc.trim() || null,
          basePrice: Number(prodPrice),
          prepTimeMinutes: Number(prodPrep),
          isAvailable: true,
          isFeatured: false,
          uploadedImages,
        });
        toast.success("Product created");
        setProdName("");
        setProdSlug("");
        setProdDesc("");
        setProdPrice("0");
        setProdPrep("15");
        resetCreateProductImages();
        setProdOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create product");
      } finally {
        setProdUploadStatus(null);
      }
    });
  }

  function handleUpdateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;

    startTransition(async () => {
      try {
        let uploadedImages: {
          imageUrl: string;
          publicId: string;
          isPrimary: boolean;
        }[] = [];

        if (editPendingImages.length > 0) {
          const uploaded = await uploadMenuImagesToCloudinary(
            editPendingImages.map((img) => img.file),
            (current, total) =>
              setEditUploadStatus(`Uploading photo ${current} of ${total}...`),
          );
          uploadedImages = uploaded.map((u, idx) => ({
            imageUrl: u.imageUrl,
            publicId: u.publicId,
            isPrimary:
              editPrimary?.kind === "pending" &&
              editPendingImages[idx]?.tempId === editPrimary.tempId,
          }));
        }

        const primaryImageId =
          editPrimary?.kind === "saved" ? editPrimary.id : null;

        setEditUploadStatus("Saving changes...");
        await updateProductAction({
          productId: editingProduct.id,
          categoryId: Number(editCategoryId || editingProduct.category.id),
          name: editName,
          slug: editSlug || formatCategorySlug(editName),
          description: editDesc.trim() || null,
          basePrice: Number(editPrice),
          prepTimeMinutes: Number(editPrep),
          isAvailable: editIsAvailable,
          isFeatured: editIsFeatured,
          uploadedImages,
          removedImageIds: editRemovedImageIds,
          primaryImageId,
        });
        toast.success("Product updated");
        closeEditProductDialog();
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update product");
      } finally {
        setEditUploadStatus(null);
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

        <Dialog open={prodOpen} onOpenChange={handleProdOpenChange}>
          <DialogTrigger render={<Button size="sm" disabled={categories.length === 0} />}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Product
          </DialogTrigger>
          <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
            <DialogHeader className="border-b bg-muted/20 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LuUtensils className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <DialogTitle>Create Product</DialogTitle>
                  <DialogDescription>
                    Add a new dish or beverage with optional gallery photos.
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            <form
              onSubmit={handleCreateProduct}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="space-y-4 rounded-lg border bg-card/50 p-4">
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
                      <SelectContent className="max-h-72">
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
                      placeholder="Pork Sisig"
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
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-desc">Description</Label>
                    <Textarea
                      id="prod-desc"
                      rows={3}
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      placeholder="Short description of ingredients or serving style"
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
                </div>

                <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                  <MenuImageUploader
                    savedImages={[]}
                    pendingImages={prodPendingImages}
                    primarySelection={prodPrimary}
                    onAddPending={handleAddCreatePending}
                    onRemoveSaved={() => {}}
                    onRemovePending={handleRemoveCreatePending}
                    onSelectPrimary={setProdPrimary}
                    disabled={isPending}
                  />
                </div>
              </div>
              <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isPending}
                  onClick={() => handleProdOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending
                    ? (prodUploadStatus ?? "Saving...")
                    : "Create Product"}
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
                    {products.map((product) => {
                      const coverUrl =
                        product.images[0]?.imageUrl ?? product.imageUrl;
                      return (
                        <TableRow key={product.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                                {coverUrl ? (
                                  <Image
                                    src={coverUrl}
                                    alt={product.name}
                                    fill
                                    sizes="40px"
                                    className="object-cover"
                                  />
                                ) : (
                                  <LuUtensils
                                    className="h-4 w-4 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{product.name}</p>
                                {product.images.length > 0 && (
                                  <p className="text-xs text-muted-foreground">
                                    {product.images.length}{" "}
                                    {product.images.length === 1
                                      ? "photo"
                                      : "photos"}
                                  </p>
                                )}
                              </div>
                            </div>
                          </TableCell>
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
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isPending}
                                onClick={() => openEditProductDialog(product)}
                                aria-label={`Edit ${product.name}`}
                              >
                                <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                                Edit
                              </Button>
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
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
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

      {/* Edit Product Dialog */}
      <Dialog
        open={editingProduct !== null}
        onOpenChange={(open) => {
          if (!open) closeEditProductDialog();
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuPencil className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogTitle>Edit Product</DialogTitle>
                <DialogDescription>
                  Update product details, manage gallery photos, and choose the cover image.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form
            onSubmit={handleUpdateProduct}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-cat">
                    Category <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Select
                    value={editCategoryId}
                    onValueChange={(val) => val && setEditCategoryId(val)}
                  >
                    <SelectTrigger id="edit-prod-cat" className="w-full">
                      <SelectValue placeholder="Select category">
                        {categories.find((c) => String(c.id) === editCategoryId)
                          ?.name ?? "Select category"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-name">
                    Product Name <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-prod-name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-slug">
                    Slug <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-prod-slug"
                    required
                    value={editSlug}
                    onChange={(e) => setEditSlug(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-desc">Description</Label>
                  <Textarea
                    id="edit-prod-desc"
                    rows={3}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Short description of ingredients or serving style"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-prod-price">
                      Base Price (PHP) <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="edit-prod-price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="edit-prod-prep">
                      Prep Time (mins) <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="edit-prod-prep"
                      type="number"
                      min="1"
                      max="240"
                      required
                      value={editPrep}
                      onChange={(e) => setEditPrep(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 pt-1">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="edit-prod-available"
                      checked={editIsAvailable}
                      onCheckedChange={(checked) =>
                        setEditIsAvailable(checked === true)
                      }
                    />
                    <Label htmlFor="edit-prod-available" className="font-normal">
                      Available for ordering
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="edit-prod-featured"
                      checked={editIsFeatured}
                      onCheckedChange={(checked) =>
                        setEditIsFeatured(checked === true)
                      }
                    />
                    <Label htmlFor="edit-prod-featured" className="font-normal">
                      Featured dish
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <MenuImageUploader
                  savedImages={editSavedImages}
                  pendingImages={editPendingImages}
                  primarySelection={editPrimary}
                  onAddPending={handleAddEditPending}
                  onRemoveSaved={handleRemoveEditSaved}
                  onRemovePending={handleRemoveEditPending}
                  onSelectPrimary={setEditPrimary}
                  disabled={isPending}
                />
              </div>
            </div>
            <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={closeEditProductDialog}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? (editUploadStatus ?? "Saving...")
                  : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
