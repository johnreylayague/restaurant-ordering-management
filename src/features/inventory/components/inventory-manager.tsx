"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LuPackage, LuPlus, LuSearchX } from "react-icons/lu";
import { toast } from "sonner";
import {
  adjustStockAction,
  createInventoryItemAction,
} from "@/features/inventory/actions/inventory.actions";
import { Button, buttonVariants } from "@/components/ui/button";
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

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [unit, setUnit] = useState<"G" | "KG" | "ML" | "L" | "PCS">("KG");
  const [currentStock, setCurrentStock] = useState("0");
  const [reorderThreshold, setReorderThreshold] = useState("10");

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
                <TableHead className="text-right">Quick Adjust</TableHead>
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
    </div>
  );
}
