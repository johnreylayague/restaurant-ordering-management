import { prisma } from "@/lib/prisma";
import { PERMISSIONS } from "@/features/authentication/constants/permissions";
import { requirePermissionOrRedirect } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "@/features/settings/components/settings-form";

export default async function AdminSettingsPage() {
  await requirePermissionOrRedirect(PERMISSIONS.SETTINGS_MANAGE, "/staff");

  const settings = await prisma.restaurantSettings.findUnique({
    where: { id: "default" },
  });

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
