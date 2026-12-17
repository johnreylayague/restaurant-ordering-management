import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ROUTES } from "@/lib/constants/routes";
import {
  requireActivePage,
  requireAuthenticatedUserAccess,
} from "@/features/authentication/services/access-control.service";
import { PageHeader } from "@/components/shared/page-header";
import { AddressManager } from "@/features/customers/components/address-manager";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildPaginatedResult,
  getQueryParam,
  parsePaginationParams,
} from "@/lib/pagination";

interface CustomerProfilePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CustomerProfilePage({
  searchParams,
}: CustomerProfilePageProps) {
  await requireActivePage("/customer/profile");
  const userAccess = await requireAuthenticatedUserAccess(ROUTES.AUTH.SIGN_IN);
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");

  const profile = await prisma.customerProfile.findUnique({
    where: { userId: userAccess.userId },
    select: { id: true },
  });

  const where: Prisma.AddressWhereInput = profile
    ? { customerProfileId: profile.id }
    : { id: -1 };
  if (q) {
    where.OR = [
      { label: { contains: q } },
      { street: { contains: q } },
      { barangay: { contains: q } },
      { city: { contains: q } },
    ];
  }

  const [addresses, total] = profile
    ? await prisma.$transaction([
        prisma.address.findMany({
          where,
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }, { id: "desc" }],
          skip,
          take,
        }),
        prisma.address.count({ where }),
      ])
    : [[], 0];

  const { meta } = buildPaginatedResult(addresses, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account details and saved delivery addresses."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Name</p>
            <p className="font-medium">{userAccess.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="font-medium">{userAccess.email}</p>
          </div>
        </CardContent>
      </Card>

      <TableToolbar
        searchPlaceholder="Search saved addresses by label, street, or city..."
        searchAriaLabel="Search saved addresses"
      />

      <AddressManager
        addresses={addresses}
        hasActiveFilters={Boolean(q)}
      />

      <PaginationControls
        meta={meta}
        pathname="/customer/profile"
        searchParams={resolvedSearchParams}
        itemLabel="addresses"
      />
    </div>
  );
}
