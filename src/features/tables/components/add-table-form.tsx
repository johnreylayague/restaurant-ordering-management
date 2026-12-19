"use client";

import { useState, useTransition } from "react";
import { LuPlus } from "react-icons/lu";
import { toast } from "sonner";
import { createDiningTableAction } from "@/features/tables/actions/table.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AddTableForm() {
  const [isPending, startTransition] = useTransition();
  const [tableNumber, setTableNumber] = useState("");
  const [capacity, setCapacity] = useState("4");
  const [zone, setZone] = useState("Main Hall");

  function handleCreateTable(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      try {
        await createDiningTableAction({
          tableNumber,
          capacity: Number(capacity),
          zone: zone || null,
        });
        toast.success(`Table ${tableNumber} created`);
        setTableNumber("");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create table");
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add Dining Table</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCreateTable} className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="tbl-num">
              Table Number <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="tbl-num"
              required
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              placeholder="T-05"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="tbl-cap">
              Capacity <span className="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="tbl-cap"
              type="number"
              min="1"
              max="50"
              required
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="tbl-zone">Zone</Label>
            <Input
              id="tbl-zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={isPending}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            {isPending ? "Adding..." : "Add Table"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
