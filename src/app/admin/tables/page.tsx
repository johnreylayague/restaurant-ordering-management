import Link from "next/link";
import QRCode from "qrcode";
import { LuExternalLink, LuPlus, LuTrash2 } from "react-icons/lu";
import { requireAdmin } from "@/lib/auth";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createTableAction, deleteTableAction } from "./actions";
import { PrintButton } from "./print-button";

export default async function AdminTablesPage() {
  await requireAdmin();

  const tables = await prisma.diningTable.findMany({
    orderBy: { number: "asc" },
  });

  const tablesWithQr = await Promise.all(
    tables.map(async (table) => {
      const url = `${env.APP_URL}/menu?table=${table.number}`;
      const qrDataUrl = await QRCode.toDataURL(url, {
        width: 220,
        margin: 1,
      });
      return { ...table, url, qrDataUrl };
    })
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-950">
            Tables &amp; QR Codes
          </h1>
          <p className="text-sm text-neutral-600">
            Print and place a QR code on each table so customers can scan and
            order.
          </p>
        </div>
        <PrintButton />
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle className="text-base">Add Table</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createTableAction}
            className="flex flex-wrap items-end gap-3"
          >
            <div className="w-32 space-y-1">
              <Label htmlFor="table-number">Table #</Label>
              <Input
                id="table-number"
                name="number"
                type="number"
                min="1"
                max="999"
                placeholder="3"
                required
              />
            </div>
            <div className="w-56 space-y-1">
              <Label htmlFor="table-label">Label (optional)</Label>
              <Input
                id="table-label"
                name="label"
                placeholder="e.g., Patio Table 3"
              />
            </div>
            <Button type="submit">
              <LuPlus className="h-4 w-4" aria-hidden="true" />
              Add Table
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tablesWithQr.map((table) => (
          <Card key={table.id} className="break-inside-avoid">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-base">{table.label}</CardTitle>
              <form action={deleteTableAction} className="print:hidden">
                <input type="hidden" name="id" value={table.id} />
                <Button
                  variant="ghost"
                  size="icon"
                  type="submit"
                  aria-label={`Delete ${table.label}`}
                >
                  <LuTrash2
                    className="h-4 w-4 text-red-600"
                    aria-hidden="true"
                  />
                </Button>
              </form>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={table.qrDataUrl}
                alt={`QR code for ${table.label}`}
                width={180}
                height={180}
                className="rounded-lg border border-neutral-200 p-2"
              />
              <p className="text-xs text-neutral-500">
                Scan to order — Table #{table.number}
              </p>
              <Link
                href={`/menu?table=${table.number}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-neutral-800 underline-offset-4 hover:underline print:hidden"
              >
                Open Menu Link
                <LuExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
