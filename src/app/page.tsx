import Link from "next/link";
import { LuQrCode, LuShieldCheck, LuUtensilsCrossed } from "react-icons/lu";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 p-6">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-900 text-white">
          <LuQrCode className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-950">
          QR Table Ordering
        </h1>
        <p className="max-w-md text-sm text-neutral-600">
          Scan your table QR code to browse the menu and place an order—no
          account needed. Pay at the counter when ready.
        </p>
      </div>

      <div className="grid w-full gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
              Customer Menu
            </CardTitle>
            <CardDescription>
              Open the mobile menu for a table and place your order.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/menu"
              className="inline-flex h-10 w-full items-center justify-center rounded-md bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
            >
              Browse Menu
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LuShieldCheck className="h-5 w-5" aria-hidden="true" />
              Admin Portal
            </CardTitle>
            <CardDescription>
              Manage menu items, printable table QR codes, and incoming orders.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/admin/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
            >
              Admin Login
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
