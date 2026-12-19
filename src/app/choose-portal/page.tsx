import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  LuArrowRight,
  LuBriefcase,
  LuShieldCheck,
  LuShoppingBag,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { ModeToggle } from "@/components/shared/mode-toggle";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    return <LuShieldCheck className="h-5 w-5" aria-hidden="true" />;
  }
  if (id === "staff") {
    return <LuBriefcase className="h-5 w-5" aria-hidden="true" />;
  }
  return <LuShoppingBag className="h-5 w-5" aria-hidden="true" />;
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
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="absolute right-4 top-4">
        <ModeToggle />
      </div>
      <div className="mb-8 flex items-center gap-2.5 text-lg font-bold tracking-tight text-foreground">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>Kusina Central</span>
      </div>

      <main className="w-full max-w-lg">
        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-muted/20 pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuUtensilsCrossed className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <CardTitle className="text-xl">Choose a portal</CardTitle>
                <CardDescription>
                  Signed in as {userAccess.email}. Select where you want to go.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 pt-6">
            {portals.map((portal) => (
              <form
                key={portal.id}
                action={selectPortalAction.bind(null, portal.id)}
              >
                <button
                  type="submit"
                  className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      {renderPortalIcon(portal.id)}
                    </span>
                    <div>
                      <div className="font-semibold text-foreground">
                        {portal.label}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {portal.description}
                      </p>
                    </div>
                  </div>
                  <LuArrowRight
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </button>
              </form>
            ))}
          </CardContent>

          <CardFooter className="flex items-center justify-between border-t bg-muted/10 pt-4">
            <span className="text-xs text-muted-foreground">
              Want to switch accounts?
            </span>
            <SignOutButton className="border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground" />
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
