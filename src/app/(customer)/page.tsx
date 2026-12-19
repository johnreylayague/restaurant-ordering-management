import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import {
  LuClock,
  LuShoppingBag,
  LuStore,
  LuUtensils,
} from "react-icons/lu";
import { requireActivePage } from "@/features/authentication/services/access-control.service";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatPHP } from "@/lib/currency";

const highlights = [
  {
    title: "Delivery, Pickup & Dine-in",
    description:
      "Seamless ordering across every fulfillment channel powered by one centralized engine.",
    icon: LuShoppingBag,
  },
  {
    title: "Real-Time Kitchen Sync",
    description:
      "Every accepted order routes straight to the Kitchen Display System with live prep timers.",
    icon: LuClock,
  },
  {
    title: "Transparent PHP Pricing",
    description: `All totals—including VAT and delivery fees (e.g. ${formatPHP(50)})—are verified server-side.`,
    icon: LuUtensils,
  },
];

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/");
}

export default async function CustomerHomePage() {
  await requireActivePage("/");
  return (
    <div className="space-y-12">
      <section className="rounded-2xl border bg-linear-to-br from-card via-card to-muted/50 px-6 py-12 sm:px-10 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <StatusBadge status="success" label="Now Open • Order Online" />
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            Freshly cooked Filipino favorites, ordered effortlessly.
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Kusina Central connects our online menu, in-house Point of Sale,
            Kitchen Display System, and ingredient inventory into one reliable
            restaurant platform.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/menu" className={buttonVariants({ size: "lg" })}>
              <LuUtensils className="mr-2 h-4 w-4" aria-hidden="true" />
              Browse Menu
            </Link>
            <Link
              href="/customer/orders"
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              <LuStore className="mr-2 h-4 w-4" aria-hidden="true" />
              My Orders
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="highlights-heading" className="space-y-4">
        <h2
          id="highlights-heading"
          className="text-xl font-semibold tracking-tight text-foreground"
        >
          Built for Guests and Restaurant Teams
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardHeader>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
