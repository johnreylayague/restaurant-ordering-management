import Link from "next/link";
import {
  LuClipboardList,
  LuLayoutDashboard,
  LuLogOut,
  LuQrCode,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { getCurrentAdmin } from "@/lib/auth";
import { logoutAction } from "@/app/admin/login/actions";
import { Button } from "@/components/ui/button";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-6">
            <Link
              href="/admin"
              className="flex items-center gap-2 font-semibold text-neutral-900"
            >
              <LuLayoutDashboard className="h-5 w-5" aria-hidden="true" />
              <span>QR Admin</span>
            </Link>
            <nav aria-label="Admin navigation" className="flex items-center gap-4 text-sm">
              <Link
                href="/admin/orders"
                className="flex items-center gap-1.5 text-neutral-700 hover:text-neutral-950"
              >
                <LuClipboardList className="h-4 w-4" aria-hidden="true" />
                Orders
              </Link>
              <Link
                href="/admin/menu"
                className="flex items-center gap-1.5 text-neutral-700 hover:text-neutral-950"
              >
                <LuUtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                Menu
              </Link>
              <Link
                href="/admin/tables"
                className="flex items-center gap-1.5 text-neutral-700 hover:text-neutral-950"
              >
                <LuQrCode className="h-4 w-4" aria-hidden="true" />
                Tables &amp; QR
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-500">{admin.email}</span>
            <form action={logoutAction}>
              <Button variant="outline" size="sm" type="submit">
                <LuLogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-6">{children}</main>
    </div>
  );
}
