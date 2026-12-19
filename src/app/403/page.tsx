import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowLeft, LuLogIn, LuShieldAlert } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { resolveActivePortalDestination } from "@/features/authentication/services/access-control.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "403 Forbidden",
  description: "You do not have permission to access this resource.",
  robots: { index: false, follow: false },
};

export default async function ForbiddenPage() {
  const destination = await resolveActivePortalDestination();

  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <LuShieldAlert className="h-7 w-7" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wide text-destructive uppercase">
        403 Forbidden
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
        Access Denied
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You do not have the required permissions to view this page. Contact an
        administrator if you believe this is a mistake.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button
          nativeButton={false}
          render={<Link href={destination.href} />}
          variant="outline"
        >
          <LuArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
          {destination.label}
        </Button>
        <Button
          nativeButton={false}
          render={<Link href={destination.signInHref} />}
        >
          <LuLogIn className="mr-2 h-4 w-4" aria-hidden="true" />
          Switch Account
        </Button>
      </div>
    </main>
  );
}
