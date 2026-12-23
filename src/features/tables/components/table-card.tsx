"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  LuDoorClosed,
  LuDoorOpen,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import { toast } from "sonner";
import {
  closeDiningSessionAction,
  deleteDiningTableAction,
  openDiningSessionAction,
  updateDiningTableAction,
} from "@/features/tables/actions/table.actions";
import {
  editTableSchema,
  type EditTableFormValues,
} from "@/features/tables/schemas/table.schema";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/shared/status-badge";

export interface TableItem {
  id: number;
  tableNumber: string;
  capacity: number;
  zone: string | null;
  status: string;
  openSessionId: number | null;
  guestCount: number | null;
}

export function TableCard({
  table,
  canManage,
}: {
  table: TableItem;
  canManage: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditTableFormValues>({
    resolver: zodResolver(editTableSchema),
    defaultValues: {
      tableNumber: table.tableNumber,
      capacity: table.capacity,
    },
  });

  const isBusy = isPending || isSubmitting;

  function handleOpenEdit() {
    reset({
      tableNumber: table.tableNumber,
      capacity: table.capacity,
    });
    setIsEditOpen(true);
  }

  async function onUpdateTable(values: EditTableFormValues) {
    try {
      await updateDiningTableAction({
        id: table.id,
        tableNumber: values.tableNumber,
        capacity: values.capacity,
      });
      toast.success("Dining table updated");
      setIsEditOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update table");
    }
  }

  function handleDeleteTable() {
    startTransition(async () => {
      try {
        await deleteDiningTableAction({ id: table.id });
        toast.success("Dining table deleted");
        setIsDeleteOpen(false);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to delete table");
      }
    });
  }

  function handleOpenSession() {
    startTransition(async () => {
      try {
        await openDiningSessionAction({
          diningTableId: table.id,
          guestCount: Math.min(2, table.capacity),
        });
        toast.success("Dining session opened");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to open session");
      }
    });
  }

  function handleCloseSession(sessionId: number) {
    startTransition(async () => {
      try {
        await closeDiningSessionAction({ diningSessionId: sessionId });
        toast.success("Dining session closed & table released");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to close session");
      }
    });
  }

  return (
    <>
      <Card>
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
          <CardFooter className="flex flex-col gap-2">
            {table.openSessionId ? (
              <Button
                size="sm"
                variant="outline"
                className="w-full"
                disabled={isPending}
                onClick={() => handleCloseSession(table.openSessionId!)}
              >
                <LuDoorClosed className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {isPending ? "Closing..." : "Close Session"}
              </Button>
            ) : (
              <Button
                size="sm"
                className="w-full"
                disabled={isPending}
                onClick={handleOpenSession}
              >
                <LuDoorOpen className="mr-1.5 h-4 w-4" aria-hidden="true" />
                {isPending ? "Opening..." : "Open Session"}
              </Button>
            )}
            <div className="flex w-full gap-2">
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                disabled={isPending}
                onClick={handleOpenEdit}
              >
                <LuPencil className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1 text-destructive hover:bg-destructive/10 hover:text-destructive"
                disabled={isPending}
                onClick={() => setIsDeleteOpen(true)}
              >
                <LuTrash2 className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>

      {/* Edit table dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuPencil className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-left">
                <DialogTitle>Edit Table {table.tableNumber}</DialogTitle>
                <DialogDescription>
                  Update the table number and seating capacity.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <form
            onSubmit={handleSubmit(onUpdateTable)}
            className="flex flex-1 flex-col overflow-hidden"
            noValidate
          >
            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                <div className="space-y-2">
                  <Label htmlFor={`edit-table-number-${table.id}`}>Table Number</Label>
                  <Input
                    id={`edit-table-number-${table.id}`}
                    maxLength={30}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.tableNumber)}
                    aria-describedby={
                      errors.tableNumber
                        ? `edit-table-number-error-${table.id}`
                        : undefined
                    }
                    {...register("tableNumber")}
                  />
                  {errors.tableNumber && (
                    <p
                      id={`edit-table-number-error-${table.id}`}
                      className="text-xs text-destructive"
                    >
                      {errors.tableNumber.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`edit-table-capacity-${table.id}`}>Capacity</Label>
                  <Input
                    id={`edit-table-capacity-${table.id}`}
                    type="number"
                    min={1}
                    max={50}
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.capacity)}
                    aria-describedby={
                      errors.capacity
                        ? `edit-table-capacity-error-${table.id}`
                        : undefined
                    }
                    {...register("capacity", { valueAsNumber: true })}
                  />
                  {errors.capacity && (
                    <p
                      id={`edit-table-capacity-error-${table.id}`}
                      className="text-xs text-destructive"
                    >
                      {errors.capacity.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => setIsEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isBusy}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete table dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <LuTrash2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="text-left">
                <DialogTitle>Delete Table {table.tableNumber}</DialogTitle>
                <DialogDescription>
                  This action cannot be undone.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6 py-5 text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-medium text-foreground">
              Table {table.tableNumber}
            </span>
            ? Tables with active or historical dining sessions cannot be deleted.
          </div>
          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setIsDeleteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              onClick={handleDeleteTable}
            >
              {isPending ? "Deleting..." : "Delete Table"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
