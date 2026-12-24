import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import {
  getCustomerProfileDetails,
  listCustomerAddresses,
} from "@/features/customers/services/customer-profile.service";
import { PageHeader } from "@/components/shared/page-header";
import { AddressManager } from "@/features/customers/components/address-manager";
import { ProfileDetailsForm } from "@/features/customers/components/profile-details-form";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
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

  const [profileDetails, { addresses, total }] = await Promise.all([
    getCustomerProfileDetails(userAccess.userId),
    listCustomerAddresses({
      userId: userAccess.userId,
      search: q || undefined,
      skip,
      take,
    }),
  ]);

  const resolvedProfile = profileDetails ?? {
    name: userAccess.name,
    email: userAccess.email,
    phone: "",
  };

  const { meta } = buildPaginatedResult(addresses, total, { page, pageSize });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your account details and saved delivery addresses."
      />

      <ProfileDetailsForm
        initialName={resolvedProfile.name}
        initialEmail={resolvedProfile.email}
        initialPhone={resolvedProfile.phone}
      />

      <TableToolbar
        searchPlaceholder="Search saved addresses by label, street, or city..."
        searchAriaLabel="Search saved addresses"
      />

      <AddressManager
        addresses={addresses.map((addr) => ({
          ...addr,
          latitude: addr.latitude !== null ? Number(addr.latitude) : null,
          longitude: addr.longitude !== null ? Number(addr.longitude) : null,
        }))}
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
