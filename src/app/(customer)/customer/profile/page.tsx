import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { listCustomerAddresses } from "@/features/customers/services/customer-profile.service";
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

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/customer/profile");
}

export default async function CustomerProfilePage({
  searchParams,
}: CustomerProfilePageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.CUSTOMER_PROFILE_VIEW,
    "/customer/profile",
  );
  const resolvedSearchParams = await searchParams;
  const { page, pageSize, skip, take } = parsePaginationParams(
    resolvedSearchParams,
    { pageSize: 10 },
  );
  const q = getQueryParam(resolvedSearchParams, "q");

  const { addresses, total } = await listCustomerAddresses({
    userId: userAccess.userId,
    search: q || undefined,
    skip,
    take,
  });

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
