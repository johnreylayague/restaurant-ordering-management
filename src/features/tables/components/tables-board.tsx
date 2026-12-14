"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuDoorClosed,
  LuDoorOpen,
  LuPlus,
  LuSearchX,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  closeDiningSessionAction,
  createDiningTableAction,
  openDiningSessionAction,
} from "@/features/tables/actions/table.actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";

interface TableItem {
  id: number;
  tableNumber: string;
  capacity: number;
  zone: string | null;
  status: string;
  openSessionId: number | null;
  guestCount: number | null;
}

export function TablesBoard({
  tables,
  canManage = true,
  hasActiveFilters = false,
}: {
  tables: TableItem[];
  canManage?: boolean;
  hasActiveFilters?: boolean;
}) {
  const router = useRouter();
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
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to create table");
      }
    });
  }

  function handleOpen(tableId: number, cap: number) {
    startTransition(async () => {
      try {
        await openDiningSessionAction({
          diningTableId: tableId,
          guestCount: Math.min(2, cap),
        });
        toast.success("Dining session opened");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to open session");
      }
    });
  }

  function handleClose(sessionId: number) {
    startTransition(async () => {
      try {
        await closeDiningSessionAction({ diningSessionId: sessionId });
        toast.success("Dining session closed & table released");
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to close session");
      }
    });
  }

  return (
    <div className="space-y-6">
      {canManage && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Dining Table</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTable} className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label htmlFor="tbl-num">Table Number</Label>
                <Input
                  id="tbl-num"
                  required
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="T-05"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="tbl-cap">Capacity</Label>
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
                Add Table
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {tables.length === 0 ? (
        <EmptyState
          icon={
            hasActiveFilters ? (
              <LuSearchX className="h-6 w-6" />
            ) : (
              <LuUtensilsCrossed className="h-6 w-6" />
            )
          }
          title={
            hasActiveFilters ? "No matching tables" : "No dining tables yet"
          }
          description={
            hasActiveFilters
              ? "No dining tables match your current search or status filter."
              : "Add your first dining table using the form above to start opening dine-in sessions."
          }
          action={
            hasActiveFilters ? (
              <Link
                href="/staff/tables"
                className={buttonVariants({ variant: "outline" })}
              >
                Clear filters
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
          <Card key={table.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base">Table {table.tableNumber}</CardTitle>
                <CardDescription>
                  {table.zone ?? "Main"} • Seats {table.capacity}
                </CardDescription>
              </div>
              <StatusBadge
                status={table.status === "AVAILABLE" ? "success" : "warning"}
                label={table.status}
              />
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {table.openSessionId
                ? `Active session (${table.guestCount ?? 1} guest(s))`
                : "Ready for seating"}
            </CardContent>
            {canManage && (
              <CardFooter>
                {table.openSessionId ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    disabled={isPending}
                    onClick={() => handleClose(table.openSessionId!)}
                  >
                    <LuDoorClosed className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Close Session
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="w-full"
                    disabled={isPending}
                    onClick={() => handleOpen(table.id, table.capacity)}
                  >
                    <LuDoorOpen className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Open Session
                  </Button>
                )}
              </CardFooter>
            )}
          </Card>
        ))}
        </div>
      )}
    </div>
  );
}
