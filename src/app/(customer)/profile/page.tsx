import { prisma } from "@/lib/prisma";
import { requireAuthenticatedActor } from "@/features/authentication/services/rbac";
import { PageHeader } from "@/components/shared/page-header";
import { AddressManager } from "@/features/customers/components/address-manager";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function CustomerProfilePage() {
  const actor = await requireAuthenticatedActor("/sign-in");

  const profile = await prisma.customerProfile.findUnique({
    where: { userId: actor.userId },
    include: { addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] } },
  });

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
            <p className="font-medium">{actor.name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="font-medium">{actor.email}</p>
          </div>
        </CardContent>
      </Card>

      <AddressManager addresses={profile?.addresses ?? []} />
    </div>
  );
}
