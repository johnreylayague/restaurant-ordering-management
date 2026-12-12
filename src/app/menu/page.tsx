import { prisma } from "@/lib/prisma";
import { MenuClient } from "./menu-client";

export default async function CustomerMenuPage({
  searchParams,
}: {
  searchParams: Promise<{ table?: string }>;
}) {
  const params = await searchParams;
  const requestedTable = Number(params.table);

  const [categories, tables] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        items: {
          orderBy: { name: "asc" },
        },
      },
    }),
    prisma.diningTable.findMany({
      where: { active: true },
      orderBy: { number: "asc" },
    }),
  ]);

  const fallbackTables =
    tables.length > 0 ? tables : [{ number: 1, label: "Table 1" }];
  const initialTableNumber =
    Number.isInteger(requestedTable) &&
    fallbackTables.some((t) => t.number === requestedTable)
      ? requestedTable
      : fallbackTables[0].number;

  return (
    <main className="min-h-screen bg-neutral-50 p-4 sm:p-6">
      <MenuClient
        categories={categories}
        tables={fallbackTables}
        initialTableNumber={initialTableNumber}
      />
    </main>
  );
}
