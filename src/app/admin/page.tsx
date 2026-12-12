import Link from "next/link";
import { LuClipboardList, LuQrCode, LuUtensilsCrossed } from "react-icons/lu";
import { requireAdmin } from "@/lib/auth";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function AdminDashboardPage() {
  const admin = await requireAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-950">
          Welcome, {admin.name}
        </h1>
        <p className="text-sm text-neutral-600">
          Manage your QR-code ordering system from one place.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LuClipboardList className="h-5 w-5" aria-hidden="true" />
              Order Queue
            </CardTitle>
            <CardDescription>
              View incoming orders and update kitchen statuses.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/orders"
              className="inline-flex h-9 w-full items-center justify-center rounded-md bg-neutral-900 px-3 text-sm font-medium text-white hover:bg-neutral-800"
            >
              Open Orders
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
              Menu Management
            </CardTitle>
            <CardDescription>
              Add categories, items, prices, and stock availability.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/menu"
              className="inline-flex h-9 w-full items-center justify-center rounded-md border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
            >
              Manage Menu
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LuQrCode className="h-5 w-5" aria-hidden="true" />
              Tables &amp; QR Codes
            </CardTitle>
            <CardDescription>
              Create tables and print scannable QR codes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/tables"
              className="inline-flex h-9 w-full items-center justify-center rounded-md border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 hover:bg-neutral-100"
            >
              Manage Tables
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
