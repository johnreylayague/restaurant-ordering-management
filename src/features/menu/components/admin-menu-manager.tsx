"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  LuLayers,
  LuListPlus,
  LuPencil,
  LuPlus,
  LuTag,
  LuTrash2,
  LuUtensils,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  addonGroupSchema,
  addonSchema,
  categorySchema,
  productSchema,
  variantSchema,
} from "@/features/menu/schemas/menu.schema";
import {
  createAddonAction,
  createAddonGroupAction,
  createCategoryAction,
  createProductAction,
  createVariantAction,
  deleteAddonAction,
  deleteAddonGroupAction,
  deleteCategoryAction,
  deleteProductAction,
  deleteVariantAction,
  toggleProductAvailabilityAction,
  updateAddonAction,
  updateAddonGroupAction,
  updateCategoryAction,
  updateProductAction,
  updateVariantAction,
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

interface AdminVariantRow {
  id: number;
  productId: number;
  productName: string;
  name: string;
  priceDelta: number;
  isAvailable: boolean;
}

type DeleteTarget =
  | { kind: "category"; id: number; name: string }
  | { kind: "product"; id: number; name: string }
  | { kind: "variant"; id: number; name: string }
  | { kind: "addonGroup"; id: number; name: string }
  | { kind: "addon"; id: number; name: string };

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

type CategoryFormValues = z.output<typeof categorySchema>;
type CategoryParsedValues = z.output<typeof categorySchema>;
type ProductFormValues = z.output<typeof productSchema>;
type ProductParsedValues = z.output<typeof productSchema>;
type VariantFormValues = z.output<typeof variantSchema>;
type VariantParsedValues = z.output<typeof variantSchema>;
type AddonGroupFormValues = z.output<typeof addonGroupSchema>;
type AddonGroupParsedValues = z.output<typeof addonGroupSchema>;
type AddonFormValues = z.output<typeof addonSchema>;
type AddonParsedValues = z.output<typeof addonSchema>;

export function AdminMenuManager({
  categories,
  products,
  addonGroups,
}: AdminMenuManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Category forms
  const [catOpen, setCatOpen] = useState(false);
  const createCategoryForm = useForm<CategoryFormValues, unknown, CategoryParsedValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      sortOrder: categories.length,
      isActive: true,
    },
  });

  // Product forms
  const [prodOpen, setProdOpen] = useState(false);
  const createProductForm = useForm<ProductFormValues, unknown, ProductParsedValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      categoryId: categories[0]?.id ?? 0,
      name: "",
      slug: "",
      description: "",
      basePrice: 0,
      prepTimeMinutes: 15,
      isAvailable: true,
      isFeatured: false,
      uploadedImages: [],
    },
  });
  const [prodPendingImages, setProdPendingImages] = useState<PendingMenuImage[]>([]);
  const [prodPrimary, setProdPrimary] = useState<PrimaryImageSelection>(null);
  const [prodUploadStatus, setProdUploadStatus] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const editProductForm = useForm<ProductFormValues, unknown, ProductParsedValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      categoryId: categories[0]?.id ?? 0,
      name: "",
      slug: "",
      description: "",
      basePrice: 0,
      prepTimeMinutes: 15,
      isAvailable: true,
      isFeatured: false,
      uploadedImages: [],
    },
  });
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
    editProductForm.reset({
      categoryId: product.category.id,
      name: product.name,
      slug: product.slug,
      description: product.description ?? "",
      basePrice: product.basePrice,
      prepTimeMinutes: product.prepTimeMinutes,
      isAvailable: product.isAvailable,
      isFeatured: product.isFeatured,
      uploadedImages: [],
    });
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

  // Variant form
  const [varOpen, setVarOpen] = useState(false);
  const createVariantForm = useForm<VariantFormValues, unknown, VariantParsedValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      productId: products[0]?.id ?? 0,
      name: "",
      priceDelta: 0,
      isAvailable: true,
      sortOrder: 0,
    },
  });

  // Add-on group form
  const [groupOpen, setGroupOpen] = useState(false);
  const createAddonGroupForm = useForm<
    AddonGroupFormValues,
    unknown,
    AddonGroupParsedValues
  >({
    resolver: zodResolver(addonGroupSchema),
    defaultValues: {
      name: "",
      minSelect: 0,
      maxSelect: 3,
      isRequired: false,
    },
  });

  // Add-on form
  const [addonOpen, setAddonOpen] = useState(false);
  const createAddonForm = useForm<AddonFormValues, unknown, AddonParsedValues>({
    resolver: zodResolver(addonSchema),
    defaultValues: {
      addonGroupId: addonGroups[0]?.id ?? 0,
      name: "",
      price: 0,
      isAvailable: true,
      sortOrder: 0,
    },
  });

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  // Edit category state
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const editCategoryForm = useForm<CategoryFormValues, unknown, CategoryParsedValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      sortOrder: 0,
      isActive: true,
    },
  });

  // Edit variant state
  const [editingVariant, setEditingVariant] = useState<AdminVariantRow | null>(null);
  const editVariantForm = useForm<VariantFormValues, unknown, VariantParsedValues>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      productId: products[0]?.id ?? 0,
      name: "",
      priceDelta: 0,
      isAvailable: true,
      sortOrder: 0,
    },
  });

  // Edit add-on group state
  const [editingAddonGroup, setEditingAddonGroup] = useState<AdminAddonGroup | null>(null);
  const editAddonGroupForm = useForm<
    AddonGroupFormValues,
    unknown,
    AddonGroupParsedValues
  >({
    resolver: zodResolver(addonGroupSchema),
    defaultValues: {
      name: "",
      minSelect: 0,
      maxSelect: 1,
      isRequired: false,
    },
  });

  // Edit add-on state
  const [editingAddon, setEditingAddon] = useState<{
    id: number;
    addonGroupId: number;
    name: string;
    price: number;
    isAvailable: boolean;
  } | null>(null);
  const editAddonForm = useForm<AddonFormValues, unknown, AddonParsedValues>({
    resolver: zodResolver(addonSchema),
    defaultValues: {
      addonGroupId: addonGroups[0]?.id ?? 0,
      name: "",
      price: 0,
      isAvailable: true,
      sortOrder: 0,
    },
  });

  const allVariants: AdminVariantRow[] = products.flatMap((p) =>
    p.variants.map((v) => ({
      id: v.id,
      productId: p.id,
      productName: p.name,
      name: v.name,
      priceDelta: v.priceDelta,
      isAvailable: v.isAvailable,
    })),
  );

  function openEditCategoryDialog(cat: AdminCategory) {
    setEditingCategory(cat);
    editCategoryForm.reset({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    });
  }

  function handleUpdateCategory(values: CategoryParsedValues) {
    if (!editingCategory) return;
    startTransition(async () => {
      try {
        await updateCategoryAction({
          id: editingCategory.id,
          name: values.name,
          slug: values.slug || formatCategorySlug(values.name),
          description: values.description?.trim() || null,
          sortOrder: values.sortOrder,
          isActive: values.isActive,
        });
        toast.success("Category updated");
        setEditingCategory(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update category");
      }
    });
  }

  function openEditVariantDialog(v: AdminVariantRow) {
    setEditingVariant(v);
    editVariantForm.reset({
      productId: v.productId,
      name: v.name,
      priceDelta: v.priceDelta,
      isAvailable: v.isAvailable,
      sortOrder: 0,
    });
  }

  function handleUpdateVariant(values: VariantParsedValues) {
    if (!editingVariant) return;
    startTransition(async () => {
      try {
        await updateVariantAction({
          id: editingVariant.id,
          productId: values.productId,
          name: values.name,
          priceDelta: values.priceDelta,
          isAvailable: values.isAvailable,
          sortOrder: 0,
        });
        toast.success("Variant updated");
        setEditingVariant(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update variant");
      }
    });
  }

  function openEditAddonGroupDialog(group: AdminAddonGroup) {
    setEditingAddonGroup(group);
    editAddonGroupForm.reset({
      name: group.name,
      minSelect: group.minSelect,
      maxSelect: group.maxSelect,
      isRequired: group.isRequired,
    });
  }

  function handleUpdateAddonGroup(values: AddonGroupParsedValues) {
    if (!editingAddonGroup) return;
    startTransition(async () => {
      try {
        await updateAddonGroupAction({
          id: editingAddonGroup.id,
          name: values.name,
          minSelect: values.minSelect,
          maxSelect: values.maxSelect,
          isRequired: values.isRequired,
        });
        toast.success("Add-on group updated");
        setEditingAddonGroup(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update add-on group");
      }
    });
  }

  function openEditAddonDialog(
    groupId: number,
    addon: { id: number; name: string; price: number; isAvailable: boolean },
  ) {
    setEditingAddon({ ...addon, addonGroupId: groupId });
    editAddonForm.reset({
      addonGroupId: groupId,
      name: addon.name,
      price: addon.price,
      isAvailable: addon.isAvailable,
      sortOrder: 0,
    });
  }

  function handleUpdateAddon(values: AddonParsedValues) {
    if (!editingAddon) return;
    startTransition(async () => {
      try {
        await updateAddonAction({
          id: editingAddon.id,
          addonGroupId: values.addonGroupId,
          name: values.name,
          price: values.price,
          isAvailable: values.isAvailable,
          sortOrder: 0,
        });
        toast.success("Add-on updated");
        setEditingAddon(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update add-on");
      }
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      try {
        if (deleteTarget.kind === "category") {
          await deleteCategoryAction(deleteTarget.id);
          toast.success("Category deleted");
        } else if (deleteTarget.kind === "product") {
          await deleteProductAction(deleteTarget.id);
          toast.success("Product deleted");
        } else if (deleteTarget.kind === "variant") {
          await deleteVariantAction(deleteTarget.id);
          toast.success("Variant deleted");
        } else if (deleteTarget.kind === "addonGroup") {
          await deleteAddonGroupAction(deleteTarget.id);
          toast.success("Add-on group deleted");
        } else if (deleteTarget.kind === "addon") {
          await deleteAddonAction(deleteTarget.id);
          toast.success("Add-on deleted");
        }
        setDeleteTarget(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete item");
      }
    });
  }

  function handleCreateCategory(values: CategoryParsedValues) {
    startTransition(async () => {
      try {
        await createCategoryAction({
          name: values.name,
          slug: values.slug || formatCategorySlug(values.name),
          description: values.description?.trim() || null,
          sortOrder: categories.length,
          isActive: true,
        });
        toast.success("Category created");
        createCategoryForm.reset({
          name: "",
          slug: "",
          description: "",
          sortOrder: categories.length + 1,
          isActive: true,
        });
        setCatOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create category");
      }
    });
  }

  function handleCreateProduct(values: ProductParsedValues) {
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
          categoryId: values.categoryId,
          name: values.name,
          slug: values.slug || formatCategorySlug(values.name),
          description: values.description?.trim() || null,
          basePrice: values.basePrice,
          prepTimeMinutes: values.prepTimeMinutes,
          isAvailable: true,
          isFeatured: false,
          uploadedImages,
        });
        toast.success("Product created");
        createProductForm.reset({
          categoryId: categories[0]?.id ?? 0,
          name: "",
          slug: "",
          description: "",
          basePrice: 0,
          prepTimeMinutes: 15,
          isAvailable: true,
          isFeatured: false,
          uploadedImages: [],
        });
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

  function handleUpdateProduct(values: ProductParsedValues) {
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
          categoryId: values.categoryId,
          name: values.name,
          slug: values.slug || formatCategorySlug(values.name),
          description: values.description?.trim() || null,
          basePrice: values.basePrice,
          prepTimeMinutes: values.prepTimeMinutes,
          isAvailable: values.isAvailable,
          isFeatured: values.isFeatured,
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

  function handleCreateVariant(values: VariantParsedValues) {
    startTransition(async () => {
      try {
        await createVariantAction({
          productId: values.productId,
          name: values.name,
          priceDelta: values.priceDelta,
          isAvailable: true,
          sortOrder: 0,
        });
        toast.success("Variant created");
        createVariantForm.reset({
          productId: products[0]?.id ?? 0,
          name: "",
          priceDelta: 0,
          isAvailable: true,
          sortOrder: 0,
        });
        setVarOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create variant");
      }
    });
  }

  function handleCreateAddonGroup(values: AddonGroupParsedValues) {
    startTransition(async () => {
      try {
        await createAddonGroupAction({
          name: values.name,
          minSelect: values.minSelect,
          maxSelect: values.maxSelect,
          isRequired: values.minSelect > 0,
        });
        toast.success("Add-on group created");
        createAddonGroupForm.reset({
          name: "",
          minSelect: 0,
          maxSelect: 3,
          isRequired: false,
        });
        setGroupOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create add-on group");
      }
    });
  }

  function handleCreateAddon(values: AddonParsedValues) {
    startTransition(async () => {
      try {
        await createAddonAction({
          addonGroupId: values.addonGroupId,
          name: values.name,
          price: values.price,
          isAvailable: true,
          sortOrder: 0,
        });
        toast.success("Add-on created");
        createAddonForm.reset({
          addonGroupId: addonGroups[0]?.id ?? 0,
          name: "",
          price: 0,
          isAvailable: true,
          sortOrder: 0,
        });
        setAddonOpen(false);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create add-on");
      }
    });
  }

  const [activeTab, setActiveTab] = useState("products");
  const [togglingProductId, setTogglingProductId] = useState<number | null>(null);

  function handleToggleAvailability(productId: number, current: boolean) {
    setTogglingProductId(productId);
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
      } finally {
        setTogglingProductId((prev) => (prev === productId ? null : prev));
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
            <form
              onSubmit={createCategoryForm.handleSubmit(handleCreateCategory)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">
                  Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="cat-name"
                  placeholder="e.g., Silog Meals"
                  aria-invalid={Boolean(createCategoryForm.formState.errors.name)}
                  aria-describedby={
                    createCategoryForm.formState.errors.name
                      ? "cat-name-error"
                      : undefined
                  }
                  {...createCategoryForm.register("name", {
                    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                      createCategoryForm.setValue(
                        "slug",
                        formatCategorySlug(e.target.value),
                        { shouldValidate: false },
                      );
                    },
                  })}
                />
                {createCategoryForm.formState.errors.name && (
                  <p id="cat-name-error" className="text-xs text-destructive">
                    {createCategoryForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-slug">
                  Slug <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="cat-slug"
                  placeholder="silog-meals"
                  aria-invalid={Boolean(createCategoryForm.formState.errors.slug)}
                  aria-describedby={
                    createCategoryForm.formState.errors.slug
                      ? "cat-slug-error"
                      : undefined
                  }
                  {...createCategoryForm.register("slug")}
                />
                {createCategoryForm.formState.errors.slug && (
                  <p id="cat-slug-error" className="text-xs text-destructive">
                    {createCategoryForm.formState.errors.slug.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-desc">Description</Label>
                <Input
                  id="cat-desc"
                  placeholder="Optional short description"
                  aria-invalid={Boolean(
                    createCategoryForm.formState.errors.description,
                  )}
                  aria-describedby={
                    createCategoryForm.formState.errors.description
                      ? "cat-desc-error"
                      : undefined
                  }
                  {...createCategoryForm.register("description")}
                />
                {createCategoryForm.formState.errors.description && (
                  <p id="cat-desc-error" className="text-xs text-destructive">
                    {createCategoryForm.formState.errors.description.message}
                  </p>
                )}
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
              onSubmit={createProductForm.handleSubmit(handleCreateProduct)}
              className="flex min-h-0 flex-1 flex-col"
              noValidate
            >
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-cat">
                      Category <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Controller
                      control={createProductForm.control}
                      name="categoryId"
                      render={({ field }) => (
                        <Select
                          value={
                            field.value
                              ? String(field.value)
                              : categories[0]?.id
                                ? String(categories[0].id)
                                : ""
                          }
                          onValueChange={(val) => val && field.onChange(Number(val))}
                        >
                          <SelectTrigger
                            id="prod-cat"
                            className="w-full"
                            aria-invalid={Boolean(
                              createProductForm.formState.errors.categoryId,
                            )}
                            aria-describedby={
                              createProductForm.formState.errors.categoryId
                                ? "prod-cat-error"
                                : undefined
                            }
                          >
                            <SelectValue placeholder="Select category">
                              {categories.find(
                                (c) =>
                                  c.id === (field.value || categories[0]?.id || 0),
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
                      )}
                    />
                    {createProductForm.formState.errors.categoryId && (
                      <p id="prod-cat-error" className="text-xs text-destructive">
                        {createProductForm.formState.errors.categoryId.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-name">
                      Product Name <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="prod-name"
                      placeholder="Pork Sisig"
                      aria-invalid={Boolean(createProductForm.formState.errors.name)}
                      aria-describedby={
                        createProductForm.formState.errors.name
                          ? "prod-name-error"
                          : undefined
                      }
                      {...createProductForm.register("name", {
                        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                          createProductForm.setValue(
                            "slug",
                            formatCategorySlug(e.target.value),
                            { shouldValidate: false },
                          );
                        },
                      })}
                    />
                    {createProductForm.formState.errors.name && (
                      <p id="prod-name-error" className="text-xs text-destructive">
                        {createProductForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-slug">
                      Slug <span className="text-destructive" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="prod-slug"
                      aria-invalid={Boolean(createProductForm.formState.errors.slug)}
                      aria-describedby={
                        createProductForm.formState.errors.slug
                          ? "prod-slug-error"
                          : undefined
                      }
                      {...createProductForm.register("slug")}
                    />
                    {createProductForm.formState.errors.slug && (
                      <p id="prod-slug-error" className="text-xs text-destructive">
                        {createProductForm.formState.errors.slug.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prod-desc">Description</Label>
                    <Textarea
                      id="prod-desc"
                      rows={3}
                      placeholder="Short description of ingredients or serving style"
                      aria-invalid={Boolean(
                        createProductForm.formState.errors.description,
                      )}
                      aria-describedby={
                        createProductForm.formState.errors.description
                          ? "prod-desc-error"
                          : undefined
                      }
                      {...createProductForm.register("description")}
                    />
                    {createProductForm.formState.errors.description && (
                      <p id="prod-desc-error" className="text-xs text-destructive">
                        {createProductForm.formState.errors.description.message}
                      </p>
                    )}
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
                        aria-invalid={Boolean(
                          createProductForm.formState.errors.basePrice,
                        )}
                        aria-describedby={
                          createProductForm.formState.errors.basePrice
                            ? "prod-price-error"
                            : undefined
                        }
                        {...createProductForm.register("basePrice")}
                      />
                      {createProductForm.formState.errors.basePrice && (
                        <p id="prod-price-error" className="text-xs text-destructive">
                          {createProductForm.formState.errors.basePrice.message}
                        </p>
                      )}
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
                        aria-invalid={Boolean(
                          createProductForm.formState.errors.prepTimeMinutes,
                        )}
                        aria-describedby={
                          createProductForm.formState.errors.prepTimeMinutes
                            ? "prod-prep-error"
                            : undefined
                        }
                        {...createProductForm.register("prepTimeMinutes")}
                      />
                      {createProductForm.formState.errors.prepTimeMinutes && (
                        <p id="prod-prep-error" className="text-xs text-destructive">
                          {createProductForm.formState.errors.prepTimeMinutes.message}
                        </p>
                      )}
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
            <form
              onSubmit={createVariantForm.handleSubmit(handleCreateVariant)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="var-prod">
                  Product <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Controller
                  control={createVariantForm.control}
                  name="productId"
                  render={({ field }) => (
                    <Select
                      value={
                        field.value
                          ? String(field.value)
                          : products[0]?.id
                            ? String(products[0].id)
                            : ""
                      }
                      onValueChange={(val) => val && field.onChange(Number(val))}
                    >
                      <SelectTrigger
                        id="var-prod"
                        className="w-full"
                        aria-invalid={Boolean(
                          createVariantForm.formState.errors.productId,
                        )}
                        aria-describedby={
                          createVariantForm.formState.errors.productId
                            ? "var-prod-error"
                            : undefined
                        }
                      >
                        <SelectValue placeholder="Select product">
                          {products.find(
                            (p) =>
                              p.id === (field.value || products[0]?.id || 0),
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
                  )}
                />
                {createVariantForm.formState.errors.productId && (
                  <p id="var-prod-error" className="text-xs text-destructive">
                    {createVariantForm.formState.errors.productId.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="var-name">
                  Variant Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="var-name"
                  placeholder="e.g., Large"
                  aria-invalid={Boolean(createVariantForm.formState.errors.name)}
                  aria-describedby={
                    createVariantForm.formState.errors.name
                      ? "var-name-error"
                      : undefined
                  }
                  {...createVariantForm.register("name")}
                />
                {createVariantForm.formState.errors.name && (
                  <p id="var-name-error" className="text-xs text-destructive">
                    {createVariantForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="var-delta">
                  Price Delta (PHP) <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="var-delta"
                  type="number"
                  step="0.01"
                  aria-invalid={Boolean(
                    createVariantForm.formState.errors.priceDelta,
                  )}
                  aria-describedby={
                    createVariantForm.formState.errors.priceDelta
                      ? "var-delta-error"
                      : undefined
                  }
                  {...createVariantForm.register("priceDelta")}
                />
                {createVariantForm.formState.errors.priceDelta && (
                  <p id="var-delta-error" className="text-xs text-destructive">
                    {createVariantForm.formState.errors.priceDelta.message}
                  </p>
                )}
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
            <form
              onSubmit={createAddonGroupForm.handleSubmit(handleCreateAddonGroup)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="grp-name">
                  Group Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="grp-name"
                  placeholder="e.g., Extra Toppings"
                  aria-invalid={Boolean(
                    createAddonGroupForm.formState.errors.name,
                  )}
                  aria-describedby={
                    createAddonGroupForm.formState.errors.name
                      ? "grp-name-error"
                      : undefined
                  }
                  {...createAddonGroupForm.register("name")}
                />
                {createAddonGroupForm.formState.errors.name && (
                  <p id="grp-name-error" className="text-xs text-destructive">
                    {createAddonGroupForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="grp-min">Min Select</Label>
                  <Input
                    id="grp-min"
                    type="number"
                    min="0"
                    aria-invalid={Boolean(
                      createAddonGroupForm.formState.errors.minSelect,
                    )}
                    aria-describedby={
                      createAddonGroupForm.formState.errors.minSelect
                        ? "grp-min-error"
                        : undefined
                    }
                    {...createAddonGroupForm.register("minSelect")}
                  />
                  {createAddonGroupForm.formState.errors.minSelect && (
                    <p id="grp-min-error" className="text-xs text-destructive">
                      {createAddonGroupForm.formState.errors.minSelect.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="grp-max">Max Select</Label>
                  <Input
                    id="grp-max"
                    type="number"
                    min="1"
                    aria-invalid={Boolean(
                      createAddonGroupForm.formState.errors.maxSelect,
                    )}
                    aria-describedby={
                      createAddonGroupForm.formState.errors.maxSelect
                        ? "grp-max-error"
                        : undefined
                    }
                    {...createAddonGroupForm.register("maxSelect")}
                  />
                  {createAddonGroupForm.formState.errors.maxSelect && (
                    <p id="grp-max-error" className="text-xs text-destructive">
                      {createAddonGroupForm.formState.errors.maxSelect.message}
                    </p>
                  )}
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
            <form
              onSubmit={createAddonForm.handleSubmit(handleCreateAddon)}
              className="space-y-4"
              noValidate
            >
              <div className="space-y-1.5">
                <Label htmlFor="addon-grp">
                  Add-on Group <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Controller
                  control={createAddonForm.control}
                  name="addonGroupId"
                  render={({ field }) => (
                    <Select
                      value={
                        field.value
                          ? String(field.value)
                          : addonGroups[0]?.id
                            ? String(addonGroups[0].id)
                            : ""
                      }
                      onValueChange={(val) => val && field.onChange(Number(val))}
                    >
                      <SelectTrigger
                        id="addon-grp"
                        className="w-full"
                        aria-invalid={Boolean(
                          createAddonForm.formState.errors.addonGroupId,
                        )}
                        aria-describedby={
                          createAddonForm.formState.errors.addonGroupId
                            ? "addon-grp-error"
                            : undefined
                        }
                      >
                        <SelectValue placeholder="Select add-on group">
                          {addonGroups.find(
                            (g) =>
                              g.id === (field.value || addonGroups[0]?.id || 0),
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
                  )}
                />
                {createAddonForm.formState.errors.addonGroupId && (
                  <p id="addon-grp-error" className="text-xs text-destructive">
                    {createAddonForm.formState.errors.addonGroupId.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="addon-name">
                  Add-on Name <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <Input
                  id="addon-name"
                  placeholder="e.g., Extra Egg"
                  aria-invalid={Boolean(createAddonForm.formState.errors.name)}
                  aria-describedby={
                    createAddonForm.formState.errors.name
                      ? "addon-name-error"
                      : undefined
                  }
                  {...createAddonForm.register("name")}
                />
                {createAddonForm.formState.errors.name && (
                  <p id="addon-name-error" className="text-xs text-destructive">
                    {createAddonForm.formState.errors.name.message}
                  </p>
                )}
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
                  aria-invalid={Boolean(createAddonForm.formState.errors.price)}
                  aria-describedby={
                    createAddonForm.formState.errors.price
                      ? "addon-price-error"
                      : undefined
                  }
                  {...createAddonForm.register("price")}
                />
                {createAddonForm.formState.errors.price && (
                  <p id="addon-price-error" className="text-xs text-destructive">
                    {createAddonForm.formState.errors.price.message}
                  </p>
                )}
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

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList
            aria-label="Menu management sections"
            className="h-auto group-data-horizontal/tabs:h-auto w-full flex-wrap justify-start gap-1 rounded-full border border-border/70 bg-muted/40 p-1.5 sm:w-fit"
          >
            {[
              { id: "products", label: "Products", icon: LuUtensils, count: products.length },
              { id: "categories", label: "Categories", icon: LuTag, count: categories.length },
              { id: "variants", label: "Variants", icon: LuLayers, count: allVariants.length },
              { id: "addons", label: "Add-on Groups", icon: LuListPlus, count: addonGroups.length },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="group/tab inline-flex h-auto flex-none items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-foreground/80 transition-all hover:bg-background/70 hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <Badge
                    variant="secondary"
                    className="ml-0.5 rounded-full border-transparent bg-background px-2 py-0.5 text-xs font-semibold text-muted-foreground group-data-active/tab:bg-primary-foreground/20 group-data-active/tab:text-primary-foreground"
                  >
                    {tab.count}
                  </Badge>
                </TabsTrigger>
              );
            })}
          </TabsList>
        </div>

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
                            <button
                              type="button"
                              role="switch"
                              aria-checked={product.isAvailable}
                              aria-label={`${product.isAvailable ? "Mark unavailable" : "Mark available"}: ${product.name}`}
                              disabled={togglingProductId === product.id}
                              onClick={() =>
                                handleToggleAvailability(product.id, product.isAvailable)
                              }
                              className="group inline-flex cursor-pointer items-center gap-2 rounded-full py-0.5 pr-2 pl-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <span
                                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors ${
                                  product.isAvailable
                                    ? "border-emerald-600/20 bg-emerald-600"
                                    : "border-border bg-muted"
                                }`}
                              >
                                <span
                                  className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                                    product.isAvailable ? "translate-x-4" : "translate-x-0.5"
                                  }`}
                                />
                              </span>
                              <span
                                className={
                                  product.isAvailable
                                    ? "text-emerald-700 dark:text-emerald-400"
                                    : "text-muted-foreground"
                                }
                              >
                                {product.isAvailable ? "Available" : "Unavailable"}
                              </span>
                            </button>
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
                                className="text-destructive hover:text-destructive"
                                onClick={() =>
                                  setDeleteTarget({
                                    kind: "product",
                                    id: product.id,
                                    name: product.name,
                                  })
                                }
                                aria-label={`Delete ${product.name}`}
                              >
                                <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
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
                    <TableHead className="text-right">Action</TableHead>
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
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() => openEditCategoryDialog(cat)}
                            aria-label={`Edit ${cat.name}`}
                          >
                            <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            className="text-destructive hover:text-destructive"
                            onClick={() =>
                              setDeleteTarget({
                                kind: "category",
                                id: cat.id,
                                name: cat.name,
                              })
                            }
                            aria-label={`Delete ${cat.name}`}
                          >
                            <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="variants" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Variants</CardTitle>
              <CardDescription>
                Size and style options attached to products.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allVariants.length === 0 ? (
                <p className="text-sm text-muted-foreground">No variants yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Variant Name</TableHead>
                      <TableHead>Price Delta</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allVariants.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell className="font-medium">{v.productName}</TableCell>
                        <TableCell>{v.name}</TableCell>
                        <TableCell className="font-mono tabular-nums">
                          {formatPHP(v.priceDelta)}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={v.isAvailable ? "success" : "danger"}
                            label={v.isAvailable ? "Available" : "Unavailable"}
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isPending}
                              onClick={() => openEditVariantDialog(v)}
                              aria-label={`Edit variant ${v.name}`}
                            >
                              <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isPending}
                              className="text-destructive hover:text-destructive"
                              onClick={() =>
                                setDeleteTarget({
                                  kind: "variant",
                                  id: v.id,
                                  name: `${v.productName} - ${v.name}`,
                                })
                              }
                              aria-label={`Delete variant ${v.name}`}
                            >
                              <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium">{group.name}</p>
                        <span className="text-xs text-muted-foreground">
                          Select {group.minSelect}–{group.maxSelect}
                          {group.isRequired ? " (Required)" : ""}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          onClick={() => openEditAddonGroupDialog(group)}
                          aria-label={`Edit add-on group ${group.name}`}
                        >
                          <LuPencil className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending}
                          className="text-destructive hover:text-destructive"
                          onClick={() =>
                            setDeleteTarget({
                              kind: "addonGroup",
                              id: group.id,
                              name: group.name,
                            })
                          }
                          aria-label={`Delete add-on group ${group.name}`}
                        >
                          <LuTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {group.addons.map((a) => (
                        <div
                          key={a.id}
                          className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium"
                        >
                          <span className={!a.isAvailable ? "line-through opacity-60" : undefined}>
                            {a.name} (<span className="font-mono tabular-nums">+{formatPHP(a.price)}</span>)
                          </span>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => openEditAddonDialog(group.id, a)}
                            aria-label={`Edit add-on ${a.name}`}
                            className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                          >
                            <LuPencil className="h-3 w-3" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              setDeleteTarget({
                                kind: "addon",
                                id: a.id,
                                name: a.name,
                              })
                            }
                            aria-label={`Delete add-on ${a.name}`}
                            className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-destructive"
                          >
                            <LuTrash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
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
            onSubmit={editProductForm.handleSubmit(handleUpdateProduct)}
            className="flex min-h-0 flex-1 flex-col"
            noValidate
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-cat">
                    Category <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Controller
                    control={editProductForm.control}
                    name="categoryId"
                    render={({ field }) => (
                      <Select
                        value={field.value ? String(field.value) : ""}
                        onValueChange={(val) => val && field.onChange(Number(val))}
                      >
                        <SelectTrigger
                          id="edit-prod-cat"
                          className="w-full"
                          aria-invalid={Boolean(
                            editProductForm.formState.errors.categoryId,
                          )}
                          aria-describedby={
                            editProductForm.formState.errors.categoryId
                              ? "edit-prod-cat-error"
                              : undefined
                          }
                        >
                          <SelectValue placeholder="Select category">
                            {categories.find((c) => c.id === field.value)?.name ??
                              "Select category"}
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
                    )}
                  />
                  {editProductForm.formState.errors.categoryId && (
                    <p id="edit-prod-cat-error" className="text-xs text-destructive">
                      {editProductForm.formState.errors.categoryId.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-name">
                    Product Name <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-prod-name"
                    aria-invalid={Boolean(editProductForm.formState.errors.name)}
                    aria-describedby={
                      editProductForm.formState.errors.name
                        ? "edit-prod-name-error"
                        : undefined
                    }
                    {...editProductForm.register("name")}
                  />
                  {editProductForm.formState.errors.name && (
                    <p id="edit-prod-name-error" className="text-xs text-destructive">
                      {editProductForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-slug">
                    Slug <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-prod-slug"
                    aria-invalid={Boolean(editProductForm.formState.errors.slug)}
                    aria-describedby={
                      editProductForm.formState.errors.slug
                        ? "edit-prod-slug-error"
                        : undefined
                    }
                    {...editProductForm.register("slug")}
                  />
                  {editProductForm.formState.errors.slug && (
                    <p id="edit-prod-slug-error" className="text-xs text-destructive">
                      {editProductForm.formState.errors.slug.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-prod-desc">Description</Label>
                  <Textarea
                    id="edit-prod-desc"
                    rows={3}
                    placeholder="Short description of ingredients or serving style"
                    aria-invalid={Boolean(
                      editProductForm.formState.errors.description,
                    )}
                    aria-describedby={
                      editProductForm.formState.errors.description
                        ? "edit-prod-desc-error"
                        : undefined
                    }
                    {...editProductForm.register("description")}
                  />
                  {editProductForm.formState.errors.description && (
                    <p id="edit-prod-desc-error" className="text-xs text-destructive">
                      {editProductForm.formState.errors.description.message}
                    </p>
                  )}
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
                      aria-invalid={Boolean(
                        editProductForm.formState.errors.basePrice,
                      )}
                      aria-describedby={
                        editProductForm.formState.errors.basePrice
                          ? "edit-prod-price-error"
                          : undefined
                      }
                      {...editProductForm.register("basePrice")}
                    />
                    {editProductForm.formState.errors.basePrice && (
                      <p
                        id="edit-prod-price-error"
                        className="text-xs text-destructive"
                      >
                        {editProductForm.formState.errors.basePrice.message}
                      </p>
                    )}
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
                      aria-invalid={Boolean(
                        editProductForm.formState.errors.prepTimeMinutes,
                      )}
                      aria-describedby={
                        editProductForm.formState.errors.prepTimeMinutes
                          ? "edit-prod-prep-error"
                          : undefined
                      }
                      {...editProductForm.register("prepTimeMinutes")}
                    />
                    {editProductForm.formState.errors.prepTimeMinutes && (
                      <p
                        id="edit-prod-prep-error"
                        className="text-xs text-destructive"
                      >
                        {editProductForm.formState.errors.prepTimeMinutes.message}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-6 pt-1">
                  <div className="flex items-center gap-2">
                    <Controller
                      control={editProductForm.control}
                      name="isAvailable"
                      render={({ field }) => (
                        <Checkbox
                          id="edit-prod-available"
                          checked={field.value}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true)
                          }
                        />
                      )}
                    />
                    <Label htmlFor="edit-prod-available" className="font-normal">
                      Available for ordering
                    </Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Controller
                      control={editProductForm.control}
                      name="isFeatured"
                      render={({ field }) => (
                        <Checkbox
                          id="edit-prod-featured"
                          checked={field.value}
                          onCheckedChange={(checked) =>
                            field.onChange(checked === true)
                          }
                        />
                      )}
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

      {/* Edit Category Dialog */}
      <Dialog
        open={editingCategory !== null}
        onOpenChange={(open) => {
          if (!open) setEditingCategory(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update category details and visibility.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editCategoryForm.handleSubmit(handleUpdateCategory)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat-name">
                Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-cat-name"
                aria-invalid={Boolean(editCategoryForm.formState.errors.name)}
                aria-describedby={
                  editCategoryForm.formState.errors.name
                    ? "edit-cat-name-error"
                    : undefined
                }
                {...editCategoryForm.register("name")}
              />
              {editCategoryForm.formState.errors.name && (
                <p id="edit-cat-name-error" className="text-xs text-destructive">
                  {editCategoryForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat-slug">
                Slug <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-cat-slug"
                aria-invalid={Boolean(editCategoryForm.formState.errors.slug)}
                aria-describedby={
                  editCategoryForm.formState.errors.slug
                    ? "edit-cat-slug-error"
                    : undefined
                }
                {...editCategoryForm.register("slug")}
              />
              {editCategoryForm.formState.errors.slug && (
                <p id="edit-cat-slug-error" className="text-xs text-destructive">
                  {editCategoryForm.formState.errors.slug.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat-desc">Description</Label>
              <Input
                id="edit-cat-desc"
                placeholder="Optional short description"
                aria-invalid={Boolean(
                  editCategoryForm.formState.errors.description,
                )}
                aria-describedby={
                  editCategoryForm.formState.errors.description
                    ? "edit-cat-desc-error"
                    : undefined
                }
                {...editCategoryForm.register("description")}
              />
              {editCategoryForm.formState.errors.description && (
                <p id="edit-cat-desc-error" className="text-xs text-destructive">
                  {editCategoryForm.formState.errors.description.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-cat-sort">Sort Order</Label>
              <Input
                id="edit-cat-sort"
                type="number"
                min="0"
                aria-invalid={Boolean(
                  editCategoryForm.formState.errors.sortOrder,
                )}
                aria-describedby={
                  editCategoryForm.formState.errors.sortOrder
                    ? "edit-cat-sort-error"
                    : undefined
                }
                {...editCategoryForm.register("sortOrder")}
              />
              {editCategoryForm.formState.errors.sortOrder && (
                <p id="edit-cat-sort-error" className="text-xs text-destructive">
                  {editCategoryForm.formState.errors.sortOrder.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Controller
                control={editCategoryForm.control}
                name="isActive"
                render={({ field }) => (
                  <Checkbox
                    id="edit-cat-active"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                )}
              />
              <Label htmlFor="edit-cat-active" className="font-normal">
                Active category
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setEditingCategory(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Variant Dialog */}
      <Dialog
        open={editingVariant !== null}
        onOpenChange={(open) => {
          if (!open) setEditingVariant(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Variant</DialogTitle>
            <DialogDescription>Update product variant details and pricing.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editVariantForm.handleSubmit(handleUpdateVariant)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-var-prod">
                Product <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Controller
                control={editVariantForm.control}
                name="productId"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(val) => val && field.onChange(Number(val))}
                  >
                    <SelectTrigger
                      id="edit-var-prod"
                      className="w-full"
                      aria-invalid={Boolean(
                        editVariantForm.formState.errors.productId,
                      )}
                      aria-describedby={
                        editVariantForm.formState.errors.productId
                          ? "edit-var-prod-error"
                          : undefined
                      }
                    >
                      <SelectValue placeholder="Select product">
                        {products.find((p) => p.id === field.value)?.name ??
                          "Select product"}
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
                )}
              />
              {editVariantForm.formState.errors.productId && (
                <p id="edit-var-prod-error" className="text-xs text-destructive">
                  {editVariantForm.formState.errors.productId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-var-name">
                Variant Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-var-name"
                aria-invalid={Boolean(editVariantForm.formState.errors.name)}
                aria-describedby={
                  editVariantForm.formState.errors.name
                    ? "edit-var-name-error"
                    : undefined
                }
                {...editVariantForm.register("name")}
              />
              {editVariantForm.formState.errors.name && (
                <p id="edit-var-name-error" className="text-xs text-destructive">
                  {editVariantForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-var-delta">
                Price Delta (PHP) <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-var-delta"
                type="number"
                step="0.01"
                aria-invalid={Boolean(
                  editVariantForm.formState.errors.priceDelta,
                )}
                aria-describedby={
                  editVariantForm.formState.errors.priceDelta
                    ? "edit-var-delta-error"
                    : undefined
                }
                {...editVariantForm.register("priceDelta")}
              />
              {editVariantForm.formState.errors.priceDelta && (
                <p id="edit-var-delta-error" className="text-xs text-destructive">
                  {editVariantForm.formState.errors.priceDelta.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Controller
                control={editVariantForm.control}
                name="isAvailable"
                render={({ field }) => (
                  <Checkbox
                    id="edit-var-available"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                )}
              />
              <Label htmlFor="edit-var-available" className="font-normal">
                Available for ordering
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setEditingVariant(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Add-on Group Dialog */}
      <Dialog
        open={editingAddonGroup !== null}
        onOpenChange={(open) => {
          if (!open) setEditingAddonGroup(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Add-on Group</DialogTitle>
            <DialogDescription>Update selection limits and group name.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editAddonGroupForm.handleSubmit(handleUpdateAddonGroup)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-grp-name">
                Group Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-grp-name"
                aria-invalid={Boolean(
                  editAddonGroupForm.formState.errors.name,
                )}
                aria-describedby={
                  editAddonGroupForm.formState.errors.name
                    ? "edit-grp-name-error"
                    : undefined
                }
                {...editAddonGroupForm.register("name")}
              />
              {editAddonGroupForm.formState.errors.name && (
                <p id="edit-grp-name-error" className="text-xs text-destructive">
                  {editAddonGroupForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="edit-grp-min">Min Select</Label>
                <Input
                  id="edit-grp-min"
                  type="number"
                  min="0"
                  aria-invalid={Boolean(
                    editAddonGroupForm.formState.errors.minSelect,
                  )}
                  aria-describedby={
                    editAddonGroupForm.formState.errors.minSelect
                      ? "edit-grp-min-error"
                      : undefined
                  }
                  {...editAddonGroupForm.register("minSelect")}
                />
                {editAddonGroupForm.formState.errors.minSelect && (
                  <p id="edit-grp-min-error" className="text-xs text-destructive">
                    {editAddonGroupForm.formState.errors.minSelect.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-grp-max">Max Select</Label>
                <Input
                  id="edit-grp-max"
                  type="number"
                  min="1"
                  aria-invalid={Boolean(
                    editAddonGroupForm.formState.errors.maxSelect,
                  )}
                  aria-describedby={
                    editAddonGroupForm.formState.errors.maxSelect
                      ? "edit-grp-max-error"
                      : undefined
                  }
                  {...editAddonGroupForm.register("maxSelect")}
                />
                {editAddonGroupForm.formState.errors.maxSelect && (
                  <p id="edit-grp-max-error" className="text-xs text-destructive">
                    {editAddonGroupForm.formState.errors.maxSelect.message}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Controller
                control={editAddonGroupForm.control}
                name="isRequired"
                render={({ field }) => (
                  <Checkbox
                    id="edit-grp-required"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                )}
              />
              <Label htmlFor="edit-grp-required" className="font-normal">
                Required selection
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setEditingAddonGroup(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Add-on Dialog */}
      <Dialog
        open={editingAddon !== null}
        onOpenChange={(open) => {
          if (!open) setEditingAddon(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Add-on</DialogTitle>
            <DialogDescription>Update add-on group, name, price, or availability.</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={editAddonForm.handleSubmit(handleUpdateAddon)}
            className="space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="edit-addon-grp">
                Add-on Group <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Controller
                control={editAddonForm.control}
                name="addonGroupId"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : ""}
                    onValueChange={(val) => val && field.onChange(Number(val))}
                  >
                    <SelectTrigger
                      id="edit-addon-grp"
                      className="w-full"
                      aria-invalid={Boolean(
                        editAddonForm.formState.errors.addonGroupId,
                      )}
                      aria-describedby={
                        editAddonForm.formState.errors.addonGroupId
                          ? "edit-addon-grp-error"
                          : undefined
                      }
                    >
                      <SelectValue placeholder="Select add-on group">
                        {addonGroups.find((g) => g.id === field.value)?.name ??
                          "Select add-on group"}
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
                )}
              />
              {editAddonForm.formState.errors.addonGroupId && (
                <p id="edit-addon-grp-error" className="text-xs text-destructive">
                  {editAddonForm.formState.errors.addonGroupId.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-addon-name">
                Add-on Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-addon-name"
                aria-invalid={Boolean(editAddonForm.formState.errors.name)}
                aria-describedby={
                  editAddonForm.formState.errors.name
                    ? "edit-addon-name-error"
                    : undefined
                }
                {...editAddonForm.register("name")}
              />
              {editAddonForm.formState.errors.name && (
                <p id="edit-addon-name-error" className="text-xs text-destructive">
                  {editAddonForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-addon-price">
                Price (PHP) <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="edit-addon-price"
                type="number"
                step="0.01"
                min="0"
                aria-invalid={Boolean(editAddonForm.formState.errors.price)}
                aria-describedby={
                  editAddonForm.formState.errors.price
                    ? "edit-addon-price-error"
                    : undefined
                }
                {...editAddonForm.register("price")}
              />
              {editAddonForm.formState.errors.price && (
                <p id="edit-addon-price-error" className="text-xs text-destructive">
                  {editAddonForm.formState.errors.price.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Controller
                control={editAddonForm.control}
                name="isAvailable"
                render={({ field }) => (
                  <Checkbox
                    id="edit-addon-available"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked === true)}
                  />
                )}
              />
              <Label htmlFor="edit-addon-available" className="font-normal">
                Available for ordering
              </Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setEditingAddon(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">{deleteTarget?.name}</span>?
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleConfirmDelete}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
