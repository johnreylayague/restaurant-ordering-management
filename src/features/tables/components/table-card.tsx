"use client";

import { useTransition } from "react";
import { LuDoorClosed, LuDoorOpen } from "react-icons/lu";
import { toast } from "sonner";
import {
  closeDiningSessionAction,
  openDiningSessionAction,
} from "@/features/tables/actions/table.actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
        <CardFooter>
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
        </CardFooter>
      )}
    </Card>
  );
}
