"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuPackage, LuPencil, LuPlus, LuSearchX, LuTrash2 } from "react-icons/lu";
import { toast } from "sonner";
import {
  adjustStockAction,
  createInventoryItemAction,
  deleteInventoryItemAction,
  updateInventoryItemAction,
} from "@/features/inventory/actions/inventory.actions";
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

type InventoryUnit = "G" | "KG" | "ML" | "L" | "PCS";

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

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [unit, setUnit] = useState<InventoryUnit>("KG");
  const [currentStock, setCurrentStock] = useState("0");
  const [reorderThreshold, setReorderThreshold] = useState("10");

  // Edit dialog state
  const [editingItem, setEditingItem] = useState<InventoryRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editUnit, setEditUnit] = useState<InventoryUnit>("KG");
  const [editReorderThreshold, setEditReorderThreshold] = useState("10");

  // Delete dialog state
  const [deletingItem, setDeletingItem] = useState<InventoryRow | null>(null);

  function openEditDialog(item: InventoryRow) {
    setEditingItem(item);
    setEditName(item.name);
    setEditSku(item.sku);
    setEditUnit(item.unit as InventoryUnit);
    setEditReorderThreshold(String(item.reorderThreshold));
  }

  function handleUpdateInventoryItem(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    const itemId = editingItem.id;
    startTransition(async () => {
      try {
        await updateInventoryItemAction({
          id: itemId,
          name: editName,
          sku: editSku,
          unit: editUnit,
          reorderThreshold: Number(editReorderThreshold),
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

  function handleCreateInventoryItem(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createInventoryItemAction({
          name,
          sku,
          unit,
          currentStock: Number(currentStock),
          reorderThreshold: Number(reorderThreshold),
        });
        toast.success("Ingredient added");
        setName("");
        setSku("");
        setCurrentStock("0");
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
          <form onSubmit={handleCreateInventoryItem} className="grid gap-3 sm:grid-cols-6">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="inv-name">
                Name <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="inv-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Pork Belly"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-sku">
                SKU <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="inv-sku"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="ING-001"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-unit">
                Unit <span className="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Select
                value={unit}
                onValueChange={(val) =>
                  val && setUnit(val as "G" | "KG" | "ML" | "L" | "PCS")
                }
              >
                <SelectTrigger id="inv-unit" className="w-full">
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
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-stock">Opening Stock</Label>
              <Input
                id="inv-stock"
                type="number"
                step="0.01"
                min="0"
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="inv-reorder">Reorder At</Label>
              <Input
                id="inv-reorder"
                type="number"
                step="0.01"
                min="0"
                value={reorderThreshold}
                onChange={(e) => setReorderThreshold(e.target.value)}
              />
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
          <form onSubmit={handleUpdateInventoryItem} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-name">
                    Name <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-inv-name"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Pork Belly"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-sku">
                    SKU <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Input
                    id="edit-inv-sku"
                    required
                    value={editSku}
                    onChange={(e) => setEditSku(e.target.value)}
                    placeholder="ING-001"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-unit">
                    Unit <span className="text-destructive" aria-hidden="true">*</span>
                  </Label>
                  <Select
                    value={editUnit}
                    onValueChange={(val) => val && setEditUnit(val as InventoryUnit)}
                  >
                    <SelectTrigger id="edit-inv-unit" className="w-full">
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
                </div>
                <div className="space-y-1">
                  <Label htmlFor="edit-inv-reorder">Reorder At</Label>
                  <Input
                    id="edit-inv-reorder"
                    type="number"
                    step="0.01"
                    min="0"
                    value={editReorderThreshold}
                    onChange={(e) => setEditReorderThreshold(e.target.value)}
                  />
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
