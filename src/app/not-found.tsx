import Link from "next/link";
import { LuFileQuestion, LuHouse, LuUtensilsCrossed } from "react-icons/lu";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto my-12 flex max-w-lg flex-col items-center justify-center px-4 py-12 text-center">
      <div className="space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LuFileQuestion className="h-8 w-8" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            404 — Not Found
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
          <Link href="/" className={buttonVariants()}>
            <LuHouse className="mr-2 h-4 w-4" aria-hidden="true" />
            Go to Home
          </Link>
          <Link
            href="/menu"
            className={buttonVariants({ variant: "outline" })}
          >
            <LuUtensilsCrossed className="mr-2 h-4 w-4" aria-hidden="true" />
            Browse Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
