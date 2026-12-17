import Link from "next/link";
import { LuFileQuestion, LuHouse, LuUtensilsCrossed } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { resolveActivePortalDestination } from "@/features/authentication/services/access-control.service";

export default async function NotFound() {
  const destination = await resolveActivePortalDestination();

  return (
    <section className="mx-auto my-12 flex max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LuFileQuestion className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            404 â€” Not Found
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Page not found
          </h1>
          <p className="text-sm text-muted-foreground">
            The page you are looking for does not exist or is no longer
            published.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button nativeButton={false} render={<Link href={destination.href} />}>
            <LuHouse className="mr-2 h-4 w-4" aria-hidden="true" />
            {destination.label}
          </Button>
          {destination.portalId === "customer" && (
            <Button
              nativeButton={false}
              render={<Link href="/menu" />}
              variant="outline"
            >
              <LuUtensilsCrossed className="mr-2 h-4 w-4" aria-hidden="true" />
              Browse Menu
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
