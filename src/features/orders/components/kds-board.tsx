"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LuChefHat, LuCheck, LuFlame } from "react-icons/lu";
import { toast } from "sonner";
import { transitionOrderStatusAction } from "@/features/orders/actions/order-lifecycle.actions";
import { getFulfillmentLabel } from "@/features/orders/utils/order-status.utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";

interface KdsTicket {
  id: number;
  orderNumber: string;
  status: string;
  fulfillmentType: string;
  tableNumber?: string | null;
  notes: string | null;
  items: {
    id: number;
    quantity: number;
    name: string;
    variant: string | null;
    addons: string[];
    specialInstructions: string | null;
  }[];
}

export function KdsBoard({ tickets }: { tickets: KdsTicket[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function advanceOrderStatus(orderId: number, toStatus: "PREPARING" | "READY") {
    startTransition(async () => {
      try {
        await transitionOrderStatusAction({ orderId, toStatus });
        toast.success(`Ticket moved to ${toStatus}`);
        router.refresh();
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to update ticket");
      }
    });
  }

  if (tickets.length === 0) {
    return (
      <EmptyState
        icon={<LuChefHat className="h-6 w-6" />}
        title="Kitchen Queue Empty"
        description="Accepted orders from the Customer Portal and POS will appear here automatically."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {tickets.map((ticket) => (
        <Card key={ticket.id} className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="font-mono text-base">
                {ticket.orderNumber}
              </CardTitle>
              <CardDescription>
                {getFulfillmentLabel(ticket.fulfillmentType)}
                {ticket.tableNumber ? ` • Table ${ticket.tableNumber}` : ""}
              </CardDescription>
            </div>
            <StatusBadge
              status={
                ticket.status === "READY"
                  ? "success"
                  : ticket.status === "PREPARING"
                    ? "warning"
                    : "pending"
              }
              label={ticket.status}
            />
          </CardHeader>
          <CardContent className="flex-1 space-y-2 text-sm">
            <ul className="space-y-1.5">
              {ticket.items.map((item) => (
                <li key={item.id} className="border-b pb-1.5 last:border-0">
                  <span className="font-semibold">{item.quantity}x</span>{" "}
                  {item.name}
                  {item.variant ? ` (${item.variant})` : ""}
                  {item.addons.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      + {item.addons.join(", ")}
                    </p>
                  )}
                  {item.specialInstructions && (
                    <p className="text-xs font-medium text-foreground/80">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                </li>
              ))}
            </ul>
            {ticket.notes && (
              <p className="rounded bg-muted p-2 text-xs text-muted-foreground">
                Order Note: {ticket.notes}
              </p>
            )}
          </CardContent>
          <CardFooter>
            {ticket.status === "ACCEPTED" && (
              <Button
                className="w-full"
                disabled={isPending}
                onClick={() => advanceOrderStatus(ticket.id, "PREPARING")}
              >
                <LuFlame className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Start Preparing
              </Button>
            )}
            {ticket.status === "PREPARING" && (
              <Button
                className="w-full"
                disabled={isPending}
                onClick={() => advanceOrderStatus(ticket.id, "READY")}
              >
                <LuCheck className="mr-1.5 h-4 w-4" aria-hidden="true" />
                Mark Ready
              </Button>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
