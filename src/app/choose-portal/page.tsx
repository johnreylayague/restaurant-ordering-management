import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  LuBriefcase,
  LuShieldCheck,
  LuShoppingBag,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/features/authentication/components/sign-out-button";
import { selectPortalAction } from "@/features/authentication/actions/auth-portal.actions";
import {
  getAccessiblePortalOptions,
  requireAuthenticatedUserAccess,
  type AccessiblePortalOption,
} from "@/features/authentication/services/access-control.service";
import { ROUTES } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "Choose Portal",
  description: "Select which Kusina Central portal you want to open.",
  robots: { index: false, follow: false },
};

function renderPortalIcon(id: AccessiblePortalOption["id"]) {
  if (id === "admin") {
    return <LuShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />;
  }
  if (id === "staff") {
    return <LuBriefcase className="mr-2 h-4 w-4" aria-hidden="true" />;
  }
  return <LuShoppingBag className="mr-2 h-4 w-4" aria-hidden="true" />;
}

export default async function ChoosePortalPage() {
  const userAccess = await requireAuthenticatedUserAccess(ROUTES.AUTH.SIGN_IN);
  const portals = await getAccessiblePortalOptions(userAccess);

  if (portals.length === 1) {
    redirect(portals[0].href);
  }

  if (portals.length === 0) {
    redirect("/");
  }

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
        <LuUtensilsCrossed className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">
        Kusina Central
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        Choose a Portal
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        Signed in as {userAccess.email}. Select which portal you want to open.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {portals.map((portal) => (
          <form
            key={portal.id}
            action={selectPortalAction.bind(null, portal.id)}
          >
            <Button type="submit" variant="outline">
              {renderPortalIcon(portal.id)}
              {portal.label}
            </Button>
          </form>
        ))}
        <SignOutButton variant="default" size="default" className="" />
      </div>
    </main>
  );
}
