import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { getRestaurantSettings } from "@/features/settings/services/settings.service";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/features/settings/components/settings-form";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/staff/settings");
}

export default async function StaffSettingsPage() {
  await requirePermissionOrRedirect(
    PERMISSIONS.SETTINGS_VIEW,
    "/staff/settings",
  );

  const settings = await getRestaurantSettings();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Restaurant Settings"
        description="Configure VAT/tax rate, delivery fees, and inventory reservation policies."
      />
      <SettingsForm
        taxRate={settings ? Number(settings.taxRate) : 12}
        taxInclusive={settings?.taxInclusive ?? true}
        defaultDeliveryFee={settings ? Number(settings.defaultDeliveryFee) : 50}
        allowNegativeStock={settings?.allowNegativeStock ?? false}
      />
    </div>
  );
}
