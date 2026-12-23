"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LuPackage, LuPencil, LuPlus, LuSearchX, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import {
  adjustStockAction,
  createInventoryItemAction,
  deleteInventoryItemAction,
  updateInventoryItemAction,
} from "@/features/inventory/actions/inventory.actions";
import {
  createInventoryFormSchema,
  editInventoryFormSchema,
  type CreateInventoryFormValues,
  type CreateInventoryParsedValues,
  type EditInventoryFormValues,
  type EditInventoryParsedValues,
  type InventoryUnit,
} from "@/features/inventory/schemas/inventory.schema";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/shared/empty-state";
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
import { StatusBadge } from "@/components/shared/status-badge";

interface InventoryRow {
  id: number;
  name: string;
  sku: string;
  unit: string;
  currentStock: number;
  reservedStock: number;
  reorderThreshold: number;
}

export function InventoryManager({
  items,
  hasActiveFilters = false,
}: {
  items: InventoryRow[];
  hasActiveFilters?: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Create form
  const createForm = useForm<
    CreateInventoryFormValues,
    unknown,
    CreateInventoryParsedValues
  >({
    resolver: zodResolver(createInventoryFormSchema),
    defaultValues: {
      name: "",
      sku: "",
      unit: "KG",
      currentStock: 0,
      reorderThreshold: 10,
    },
  });

  // Edit dialog state
  const [editingItem, setEditingItem] = useState<InventoryRow | null>(null);
  const editForm = useForm<
    EditInventoryFormValues,
    unknown,
    EditInventoryParsedValues
  >({
    resolver: zodResolver(editInventoryFormSchema),
    defaultValues: {
      name: "",
      sku: "",
      unit: "KG",
      reorderThreshold: 10,
    },
  });

  // Delete dialog state
  const [deletingItem, setDeletingItem] = useState<InventoryRow | null>(null);

  function openEditDialog(item: InventoryRow) {
    setEditingItem(item);
    editForm.reset({
      name: item.name,
      sku: item.sku,
      unit: item.unit as InventoryUnit,
      reorderThreshold: item.reorderThreshold,
    });
  }

  function handleUpdateInventoryItem(values: EditInventoryParsedValues) {
    if (!editingItem) return;
    const itemId = editingItem.id;
    startTransition(async () => {
      try {
        await updateInventoryItemAction({
          id: itemId,
          name: values.name,
          sku: values.sku,
          unit: values.unit,
          reorderThreshold: values.reorderThreshold,
        });
        toast.success("Ingredient updated");
        setEditingItem(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update ingredient");
      }
    });
  }

  function handleDeleteInventoryItem() {
    if (!deletingItem) return;
    const itemId = deletingItem.id;
    startTransition(async () => {
      try {
        await deleteInventoryItemAction({ id: itemId });
        toast.success("Ingredient deleted");
        setDeletingItem(null);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete ingredient");
      }
    });
  }

  function handleCreateInventoryItem(values: CreateInventoryParsedValues) {
    startTransition(async () => {
      try {
        await createInventoryItemAction({
          name: values.name,
          sku: values.sku,
          unit: values.unit,
          currentStock: values.currentStock,
          reorderThreshold: values.reorderThreshold,
        });
        toast.success("Ingredient added");
        createForm.reset({
          name: "",
          sku: "",
          unit: values.unit,
          currentStock: 0,
          reorderThreshold: values.reorderThreshold,
        });
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to add ingredient");
      }
    });
  }

  function handleQuickAdjustStock(itemId: number, delta: number, reason: string) {
    startTransition(async () => {
      try {
        await adjustStockAction({
          inventoryItemId: itemId,
          quantityDelta: delta,
          reason,
        });
        toast.success(`Stock adjusted (${delta > 0 ? `+${delta}` : delta})`);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Stock adjustment failed");
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Ingredient</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={createForm.handleSubmit(handleCreateInventoryItem)}
            className="grid gap-3 sm:grid-cols-6"
            noValidate
          >
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="inv-name">
                Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="inv-name"
                placeholder="Pork Belly"
                aria-invalid={Boolean(createForm.formState.errors.name)}
                aria-describedby={
                  createForm.formState.errors.name ? "inv-name-error" : undefined
                }
                {...createForm.register("name")}
              />
              {createForm.formState.errors.name && (
                <p id="inv-name-error" className="text-xs text-destructive">
                  {createForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-sku">
                SKU <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="inv-sku"
                placeholder="ING-001"
                aria-invalid={Boolean(createForm.formState.errors.sku)}
                aria-describedby={
                  createForm.formState.errors.sku ? "inv-sku-error" : undefined
                }
                {...createForm.register("sku")}
              />
              {createForm.formState.errors.sku && (
                <p id="inv-sku-error" className="text-xs text-destructive">
                  {createForm.formState.errors.sku.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-unit">
                Unit <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Controller
                control={createForm.control}
                name="unit"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => val && field.onChange(val as InventoryUnit)}
                  >
                    <SelectTrigger
                      id="inv-unit"
                      className="w-full"
                      aria-invalid={Boolean(createForm.formState.errors.unit)}
                      aria-describedby={
                        createForm.formState.errors.unit ? "inv-unit-error" : undefined
                      }
                    >
                      <SelectValue placeholder="Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="G">G</SelectItem>
                      <SelectItem value="KG">KG</SelectItem>
                      <SelectItem value="ML">ML</SelectItem>
                      <SelectItem value="L">L</SelectItem>
                      <SelectItem value="PCS">PCS</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {createForm.formState.errors.unit && (
                <p id="inv-unit-error" className="text-xs text-destructive">
                  {createForm.formState.errors.unit.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-stock">Opening Stock</Label>
              <Input
                id="inv-stock"
                type="number"
                step="0.01"
                min="0"
                aria-invalid={Boolean(createForm.formState.errors.currentStock)}
                aria-describedby={
                  createForm.formState.errors.currentStock
                    ? "inv-stock-error"
                    : undefined
                }
                {...createForm.register("currentStock")}
              />
              {createForm.formState.errors.currentStock && (
                <p id="inv-stock-error" className="text-xs text-destructive">
                  {createForm.formState.errors.currentStock.message}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-reorder">Reorder At</Label>
              <Input
                id="inv-reorder"
                type="number"
                step="0.01"
                min="0"
                aria-invalid={Boolean(createForm.formState.errors.reorderThreshold)}
                aria-describedby={
                  createForm.formState.errors.reorderThreshold
                    ? "inv-reorder-error"
                    : undefined
                }
                {...createForm.register("reorderThreshold")}
              />
              {createForm.formState.errors.reorderThreshold && (
                <p id="inv-reorder-error" className="text-xs text-destructive">
                  {createForm.formState.errors.reorderThreshold.message}
                </p>
              )}
            </div>
            <div className="flex items-end sm:col-span-2">
              <Button type="submit" disabled={isPending}>
                <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Add Ingredient
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Stock Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ingredient</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Current</TableHead>
                <TableHead>Reserved</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="p-4">
                    <EmptyState
                      className="border-0 bg-transparent py-8"
                      icon={
                        hasActiveFilters ? (
                          <LuSearchX className="h-6 w-6" />
                        ) : (
                          <LuPackage className="h-6 w-6" />
                        )
                      }
                      title={
                        hasActiveFilters
                          ? "No matching inventory items"
                          : "No inventory items yet"
                      }
                      description={
                        hasActiveFilters
                          ? "No ingredients match your current search or unit filter."
                          : "Add your first ingredient using the form above."
                      }
                      action={
                        hasActiveFilters ? (
                          <Link
                            href="/staff/inventory"
                            className={buttonVariants({ variant: "outline" })}
                          >
                            Clear filters
                          </Link>
                        ) : undefined
                      }
                    />
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => {
                  const available = item.currentStock - item.reservedStock;
                  const isLow = available <= item.reorderThreshold;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell className="font-mono text-xs">{item.sku}</TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {item.currentStock} {item.unit}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {item.reservedStock} {item.unit}
                      </TableCell>
                      <TableCell className="font-mono tabular-nums">
                        {available} {item.unit}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          status={isLow ? "danger" : "success"}
                          label={isLow ? "Low Stock" : "Healthy"}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() =>
                              handleQuickAdjustStock(item.id, 10, "Quick restock (+10)")
                            }
                          >
                            +10
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isPending}
                            onClick={() =>
                              handleQuickAdjustStock(item.id, -1, "Manual adjustment (-1)")
                            }
                          >
                            -1
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            disabled={isPending}
                            aria-label={`Edit ${item.name}`}
                            title="Edit ingredient"
                            onClick={() => openEditDialog(item)}
                          >
                            <LuPencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            disabled={isPending}
                            aria-label={`Delete ${item.name}`}
                            title="Delete ingredient"
                            onClick={() => setDeletingItem(item)}
                          >
                            <LuTrash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog
        open={editingItem !== null}
        onOpenChange={(open) => {
          if (!open) setEditingItem(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuPencil className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogTitle>Edit Ingredient</DialogTitle>
                <DialogDescription>
                  Update ingredient details and reorder threshold.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form
            onSubmit={editForm.handleSubmit(handleUpdateInventoryItem)}
            className="flex flex-1 flex-col overflow-hidden"
            noValidate
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-name">
                    Name <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-inv-name"
                    placeholder="Pork Belly"
                    aria-invalid={Boolean(editForm.formState.errors.name)}
                    aria-describedby={
                      editForm.formState.errors.name ? "edit-inv-name-error" : undefined
                    }
                    {...editForm.register("name")}
                  />
                  {editForm.formState.errors.name && (
                    <p id="edit-inv-name-error" className="text-xs text-destructive">
                      {editForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-sku">
                    SKU <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-inv-sku"
                    placeholder="ING-001"
                    aria-invalid={Boolean(editForm.formState.errors.sku)}
                    aria-describedby={
                      editForm.formState.errors.sku ? "edit-inv-sku-error" : undefined
                    }
                    {...editForm.register("sku")}
                  />
                  {editForm.formState.errors.sku && (
                    <p id="edit-inv-sku-error" className="text-xs text-destructive">
                      {editForm.formState.errors.sku.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-unit">
                    Unit <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Controller
                    control={editForm.control}
                    name="unit"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(val) => val && field.onChange(val as InventoryUnit)}
                      >
                        <SelectTrigger
                          id="edit-inv-unit"
                          className="w-full"
                          aria-invalid={Boolean(editForm.formState.errors.unit)}
                          aria-describedby={
                            editForm.formState.errors.unit
                              ? "edit-inv-unit-error"
                              : undefined
                          }
                        >
                          <SelectValue placeholder="Unit" />
                        </SelectTrigger>
                        <SelectContent className="max-h-72">
                          <SelectItem value="G">G</SelectItem>
                          <SelectItem value="KG">KG</SelectItem>
                          <SelectItem value="ML">ML</SelectItem>
                          <SelectItem value="L">L</SelectItem>
                          <SelectItem value="PCS">PCS</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {editForm.formState.errors.unit && (
                    <p id="edit-inv-unit-error" className="text-xs text-destructive">
                      {editForm.formState.errors.unit.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-reorder">Reorder At</Label>
                  <Input
                    id="edit-inv-reorder"
                    type="number"
                    step="0.01"
                    min="0"
                    aria-invalid={Boolean(editForm.formState.errors.reorderThreshold)}
                    aria-describedby={
                      editForm.formState.errors.reorderThreshold
                        ? "edit-inv-reorder-error"
                        : undefined
                    }
                    {...editForm.register("reorderThreshold")}
                  />
                  {editForm.formState.errors.reorderThreshold && (
                    <p id="edit-inv-reorder-error" className="text-xs text-destructive">
                      {editForm.formState.errors.reorderThreshold.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setEditingItem(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deletingItem !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <LuTrash2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <DialogTitle>Delete Ingredient</DialogTitle>
                <DialogDescription>
                  This action cannot be undone.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="px-6 py-5 text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">{deletingItem?.name}</span>{" "}
            (<span className="font-mono text-xs">{deletingItem?.sku}</span>)?
          </div>
          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setDeletingItem(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDeleteInventoryItem}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
