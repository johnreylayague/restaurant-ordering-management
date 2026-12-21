import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  LuArrowLeft,
  LuCheck,
  LuChevronRight,
  LuClipboardList,
  LuCircleAlert,
  LuCircleCheck,
  LuClock,
  LuFileQuestion,
  LuInbox,
  LuInfo,
  LuLayoutDashboard,
  LuLoaderCircle,
  LuLock,
  LuPalette,
  LuPlus,
  LuReceipt,
  LuRefreshCw,
  LuSearchX,
  LuServerOff,
  LuSettings,
  LuShieldAlert,
  LuTrash2,
  LuTriangleAlert,
  LuUsers,
  LuUtensils,
  LuX,
} from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { ModeToggle } from "@/components/shared/mode-toggle";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { SectionSkeleton } from "@/components/shared/section-skeleton";
import {
  StatusBadge,
  type SemanticStatus,
} from "@/components/shared/status-badge";
import { TableToolbar } from "@/components/shared/table-toolbar";
import { buildPaginatedResult } from "@/lib/pagination";
import {
  FormControlsShowcase,
  HeaderMenuShowcase,
  NestedSidebarShowcase,
  OverlaysShowcase,
  ShadcnSidebarShowcase,
  TableStatusSwitchShowcase,
  TabsShowcase,
  ToastShowcase,
} from "./components/design-system-interactive";

export const metadata: Metadata = {
  title: "Design System | Kusina Central",
  robots: { index: false, follow: false },
};

const THEME_TOKENS = [
  {
    name: "Background",
    token: "--background",
    swatchClass: "bg-background",
    textClass: "text-foreground",
  },
  {
    name: "Foreground",
    token: "--foreground",
    swatchClass: "bg-foreground",
    textClass: "text-background",
  },
  {
    name: "Card",
    token: "--card",
    swatchClass: "bg-card",
    textClass: "text-card-foreground",
  },
  {
    name: "Primary",
    token: "--primary",
    swatchClass: "bg-primary",
    textClass: "text-primary-foreground",
  },
  {
    name: "Secondary",
    token: "--secondary",
    swatchClass: "bg-secondary",
    textClass: "text-secondary-foreground",
  },
  {
    name: "Accent",
    token: "--accent",
    swatchClass: "bg-accent",
    textClass: "text-accent-foreground",
  },
  {
    name: "Muted",
    token: "--muted",
    swatchClass: "bg-muted",
    textClass: "text-muted-foreground",
  },
  {
    name: "Destructive",
    token: "--destructive",
    swatchClass: "bg-destructive",
    textClass: "text-primary-foreground",
  },
  {
    name: "Border",
    token: "--border",
    swatchClass: "bg-border",
    textClass: "text-foreground",
  },
  {
    name: "Sidebar",
    token: "--sidebar",
    swatchClass: "bg-sidebar",
    textClass: "text-sidebar-foreground",
  },
] as const;

const BUTTON_VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const;

const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const;

const BADGE_VARIANTS = [
  "default",
  "secondary",
  "destructive",
  "outline",
  "ghost",
  "link",
] as const;

const STATUS_ITEMS: { status: SemanticStatus; label: string }[] = [
  { status: "pending", label: "Pending" },
  { status: "active", label: "Preparing" },
  { status: "success", label: "Completed" },
  { status: "warning", label: "Low Stock" },
  { status: "danger", label: "Cancelled" },
  { status: "neutral", label: "Archived" },
];

const SPACING_TOKENS = [
  { label: "gap-2", value: "0.5rem (8px)", barClass: "w-8" },
  { label: "gap-4", value: "1rem (16px)", barClass: "w-16" },
  { label: "gap-6", value: "1.5rem (24px)", barClass: "w-24" },
  { label: "gap-8", value: "2rem (32px)", barClass: "w-32" },
  { label: "gap-12", value: "3rem (48px)", barClass: "w-48" },
] as const;

const RADIUS_TOKENS = [
  { label: "rounded-sm", radiusClass: "rounded-sm" },
  { label: "rounded-md", radiusClass: "rounded-md" },
  { label: "rounded-lg", radiusClass: "rounded-lg" },
  { label: "rounded-xl", radiusClass: "rounded-xl" },
  { label: "rounded-full", radiusClass: "rounded-full" },
] as const;

const SHADOW_TOKENS = [
  { label: "shadow-xs", shadowClass: "shadow-xs" },
  { label: "shadow-sm", shadowClass: "shadow-sm" },
  { label: "shadow-md", shadowClass: "shadow-md" },
] as const;

const SAMPLE_ORDERS = [
  {
    id: "KC-1042",
    customer: "Maria Santos",
    type: "Dine-in · Table 4",
    total: "₱1,245.00",
    status: "active" as SemanticStatus,
    statusLabel: "Preparing",
  },
  {
    id: "KC-1041",
    customer: "Carlo Reyes",
    type: "Delivery",
    total: "₱680.00",
    status: "pending" as SemanticStatus,
    statusLabel: "Pending",
  },
  {
    id: "KC-1040",
    customer: "Elena Cruz",
    type: "Pickup",
    total: "₱420.50",
    status: "success" as SemanticStatus,
    statusLabel: "Completed",
  },
  {
    id: "KC-1039",
    customer: "Paolo Mendoza",
    type: "Dine-in · Table 9",
    total: "₱2,150.00",
    status: "danger" as SemanticStatus,
    statusLabel: "Cancelled",
  },
] as const;

const SAMPLE_PAGINATION = buildPaginatedResult(
  SAMPLE_ORDERS.slice(),
  24,
  { page: 1, pageSize: 5 },
);

const INLINE_ALERTS = [
  {
    id: "success",
    title: "Order saved successfully",
    description:
      "Kitchen ticket #KC-1042 has been queued and stock levels were updated.",
    containerClass:
      "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
    iconClass: "text-emerald-700 dark:text-emerald-400",
    role: "status" as const,
    icon: LuCircleCheck,
  },
  {
    id: "info",
    title: "Lunch service window active",
    description:
      "Delivery lead times are currently averaging 30 to 40 minutes.",
    containerClass:
      "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-200",
    iconClass: "text-blue-700 dark:text-blue-400",
    role: "status" as const,
    icon: LuInfo,
  },
  {
    id: "warning",
    title: "Low ingredient stock",
    description:
      "Calamansi juice concentrate is below the reorder threshold (3 bottles left).",
    containerClass:
      "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-200",
    iconClass: "text-amber-700 dark:text-amber-400",
    role: "alert" as const,
    icon: LuTriangleAlert,
  },
  {
    id: "destructive",
    title: "Payment verification failed",
    description:
      "We could not confirm this transaction with the provider. Please try again.",
    containerClass:
      "border-destructive/30 bg-destructive/10 text-destructive",
    iconClass: "text-destructive",
    role: "alert" as const,
    icon: LuCircleAlert,
  },
] as const;

const ERROR_STATE_PREVIEWS = [
  {
    code: "401 Unauthorized",
    label: "401 · Unauthorized",
    title: "Sign in required",
    description:
      "Please sign in with an authorized account to view this page.",
    actionLabel: "Sign In",
    actionIcon: LuArrowLeft,
    icon: LuLock,
    badgeClass: "bg-primary/10 text-primary",
    labelClass: "text-primary",
  },
  {
    code: "403 Forbidden",
    label: "403 · Forbidden",
    title: "Access denied",
    description:
      "You do not have permission to open this resource or perform this action.",
    actionLabel: "Back to Home",
    actionIcon: LuArrowLeft,
    icon: LuShieldAlert,
    badgeClass: "bg-destructive/10 text-destructive",
    labelClass: "text-destructive",
  },
  {
    code: "404 Not Found",
    label: "404 · Not Found",
    title: "Page not found",
    description:
      "The page you are looking for may have been moved or no longer exists.",
    actionLabel: "Back to Home",
    actionIcon: LuArrowLeft,
    icon: LuFileQuestion,
    badgeClass: "bg-muted text-muted-foreground",
    labelClass: "text-muted-foreground",
  },
  {
    code: "429 Too Many Requests",
    label: "429 · Too Many Requests",
    title: "Slow down a moment",
    description:
      "Too many requests were sent in a short time. Wait a few seconds and retry.",
    actionLabel: "Try again",
    actionIcon: LuRefreshCw,
    icon: LuClock,
    badgeClass:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    labelClass: "text-amber-800 dark:text-amber-300",
  },
  {
    code: "500 Server Error",
    label: "500 · Server Error",
    title: "Something went wrong",
    description:
      "We could not load this page right now. Please try again in a moment.",
    actionLabel: "Try again",
    actionIcon: LuRefreshCw,
    icon: LuTriangleAlert,
    badgeClass: "bg-destructive/10 text-destructive",
    labelClass: "text-destructive",
  },
  {
    code: "503 Service Unavailable",
    label: "503 · Service Unavailable",
    title: "Temporarily unavailable",
    description:
      "Our ordering system is undergoing brief maintenance. Please check back soon.",
    actionLabel: "Refresh",
    actionIcon: LuRefreshCw,
    icon: LuServerOff,
    badgeClass:
      "bg-orange-100 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300",
    labelClass: "text-orange-800 dark:text-orange-300",
  },
] as const;

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuPalette className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-none text-foreground">
                Kusina Central
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Design System (Dev Only)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="hidden sm:inline-flex">
              Terracotta &amp; Warm Stone
            </Badge>
            <ModeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Colors / Theme Tokens */}
        <section id="colors" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Colors &amp; Theme Tokens
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Semantic OKLCH tokens defined in <code>src/app/globals.css</code>.
              Toggle light and dark mode above to inspect contrast.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {THEME_TOKENS.map((item) => (
              <div
                key={item.token}
                className="overflow-hidden rounded-xl border bg-card shadow-xs"
              >
                <div
                  className={`flex h-20 items-end border-b p-3 ${item.swatchClass}`}
                >
                  <span className={`font-mono text-xs ${item.textClass}`}>
                    {item.token}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-foreground">
                    {item.name}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <Separator />

        {/* Typography */}
        <section id="typography" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Typography
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Heading hierarchy, supporting copy, and tabular monospace numeric
              formatting for PHP prices.
            </p>
          </div>
          <Card>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-3">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">
                  Heading 1 — Kusina Central Menu
                </h1>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Heading 2 — Best Sellers
                </h2>
                <h3 className="text-xl font-semibold tracking-tight text-foreground">
                  Heading 3 — Rice Meals &amp; Silog
                </h3>
                <h4 className="text-base font-semibold text-foreground">
                  Heading 4 — Order Summary
                </h4>
              </div>
              <Separator />
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm text-foreground">
                    Body text uses the default foreground token for comfortable
                    readability across light and dark surfaces.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Muted text handles secondary descriptions, helper copy, and
                    timestamps.
                  </p>
                </div>
                <div className="rounded-lg border bg-muted/20 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    PHP Price Formatting
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline gap-6">
                    <span className="font-mono text-2xl font-bold tabular-nums text-primary">
                      ₱245.00
                    </span>
                    <span className="font-mono text-lg font-semibold tabular-nums text-foreground">
                      ₱1,290.50
                    </span>
                    <span className="font-mono text-sm tabular-nums text-muted-foreground">
                      Order #KC-0042
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Buttons */}
        <section id="buttons" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Buttons
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              All real variants, sizes, icon buttons, and disabled states from{" "}
              <code>src/components/ui/button.tsx</code>.
            </p>
          </div>
          <Card>
            <CardContent className="space-y-6 pt-6">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Variants
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {BUTTON_VARIANTS.map((variant) => (
                    <Button key={variant} variant={variant}>
                      {variant.charAt(0).toUpperCase() + variant.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Sizes
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {BUTTON_SIZES.map((size) => (
                    <Button key={size} size={size}>
                      <LuPlus data-icon="inline-start" aria-hidden="true" />
                      Size {size}
                    </Button>
                  ))}
                </div>
              </div>
              <Separator />
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Icon Buttons &amp; Disabled
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="icon" aria-label="Add item">
                    <LuPlus aria-hidden="true" />
                  </Button>
                  <Button variant="outline" size="icon" aria-label="Confirm">
                    <LuCheck aria-hidden="true" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    aria-label="Delete item"
                  >
                    <LuTrash2 aria-hidden="true" />
                  </Button>
                  <Button disabled>Disabled Default</Button>
                  <Button variant="outline" disabled>
                    Disabled Outline
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Badges & Status */}
        <section id="badges" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Badges &amp; Status
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Base <code>Badge</code> variants and semantic{" "}
              <code>StatusBadge</code> tokens.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Badge Variants</CardTitle>
                <CardDescription>
                  From <code>src/components/ui/badge.tsx</code>.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2.5 pt-5">
                {BADGE_VARIANTS.map((variant) => (
                  <Badge key={variant} variant={variant}>
                    {variant.charAt(0).toUpperCase() + variant.slice(1)}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Status Badges</CardTitle>
                <CardDescription>
                  From <code>src/components/shared/status-badge.tsx</code>.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2.5 pt-5">
                {STATUS_ITEMS.map((item) => (
                  <StatusBadge
                    key={item.status}
                    status={item.status}
                    label={item.label}
                  />
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        {/* Page Header & Layout */}
        <section id="page-header" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Page Header &amp; Layout
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Standard header component used at the top of management views.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-6 shadow-xs">
            <PageHeader
              title="Menu Management"
              description="Organize categories, dishes, pricing, and daily availability."
              actions={
                <>
                  <Button variant="outline">
                    <LuRefreshCw
                      data-icon="inline-start"
                      aria-hidden="true"
                    />
                    Refresh
                  </Button>
                  <Button>
                    <LuPlus data-icon="inline-start" aria-hidden="true" />
                    Add Dish
                  </Button>
                </>
              }
            />
          </div>
        </section>

        <Separator />

        {/* Form Controls */}
        <section id="forms" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Form Controls
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Interactive <code>Input</code>, <code>Textarea</code>,{" "}
              <code>Select</code>, <code>Label</code>, and{" "}
              <code>Checkbox</code> primitives.
            </p>
          </div>
          <FormControlsShowcase />
        </section>

        <Separator />

        {/* Cards & Tabs */}
        <section id="cards-tabs" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Cards &amp; Tabs
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Primary-accented tab bar and tinted card header pattern from{" "}
              <code>ui-patterns</code>.
            </p>
          </div>
          <TabsShowcase />
        </section>

        <Separator />

        {/* Feedback & States */}
        <section id="feedback" className="space-y-8">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Feedback &amp; States
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Inline response banners, <code>EmptyState</code> patterns, loading
              placeholders, and standard error/status layouts.
            </p>
          </div>

          {/* Inline Alerts / Banners */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Inline Alerts &amp; Banners
            </h3>
            <div className="grid gap-3 md:grid-cols-2">
              {INLINE_ALERTS.map((alert) => {
                const Icon = alert.icon;
                return (
                  <div
                    key={alert.id}
                    role={alert.role}
                    className={`flex items-start gap-3 rounded-lg border px-4 py-3 ${alert.containerClass}`}
                  >
                    <Icon
                      className={`mt-0.5 h-5 w-5 shrink-0 ${alert.iconClass}`}
                      aria-hidden="true"
                    />
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold leading-snug">
                        {alert.title}
                      </p>
                      <p className="text-xs leading-relaxed opacity-90">
                        {alert.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Toast Notifications */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Toast Notifications
            </h3>
            <ToastShowcase />
          </div>

          {/* Empty Data States */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Empty Data States
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              <EmptyState
                icon={<LuInbox className="h-6 w-6" />}
                title="No records yet"
                description="Get started by creating your first menu dish or category."
                action={
                  <Button>
                    <LuPlus data-icon="inline-start" aria-hidden="true" />
                    Create record
                  </Button>
                }
              />
              <EmptyState
                icon={<LuSearchX className="h-6 w-6" />}
                title="No search results"
                description="Try adjusting your search query or clearing your active filters."
                action={
                  <Button variant="outline">
                    <LuRefreshCw data-icon="inline-start" aria-hidden="true" />
                    Clear filters
                  </Button>
                }
              />
            </div>
          </div>

          {/* Loading States */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Loading States
            </h3>
            <div className="space-y-4">
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">
                    Button Loading State
                  </CardTitle>
                  <CardDescription>
                    Disabled action buttons with a spinning{" "}
                    <code>LuLoaderCircle</code> icon during form submissions.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap items-center gap-3 pt-5">
                  <Button disabled>
                    <LuLoaderCircle
                      data-icon="inline-start"
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Saving changes...
                  </Button>
                  <Button variant="outline" disabled>
                    <LuLoaderCircle
                      data-icon="inline-start"
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    Refreshing...
                  </Button>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">Section Skeleton</CardTitle>
                  <CardDescription>
                    Used inside <code>loading.tsx</code> route boundaries.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <SectionSkeleton />
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Error & Status Previews */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Error &amp; Status Previews
            </h3>
            <p className="text-sm text-muted-foreground">
              Compact previews matching the centered layout in{" "}
              <code>src/app/(customer)/error.tsx</code>.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ERROR_STATE_PREVIEWS.map((item) => {
                const Icon = item.icon;
                const ActionIcon = item.actionIcon;
                return (
                  <Card key={item.code} className="flex flex-col">
                    <CardContent className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center">
                      <div
                        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${item.badgeClass}`}
                      >
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </div>
                      <p
                        className={`text-xs font-semibold uppercase tracking-wide ${item.labelClass}`}
                      >
                        {item.label}
                      </p>
                      <h4 className="mt-2 text-lg font-bold tracking-tight text-foreground">
                        {item.title}
                      </h4>
                      <p className="mt-1.5 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                      <Button variant="outline" size="sm" className="mt-5">
                        <ActionIcon
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        {item.actionLabel}
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <Separator />

        {/* Spacing, Radius & Shadows */}
        <section id="spacing-elevation" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Spacing, Radius &amp; Shadows
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consistent spacing scale, corner rounding, and subtle elevation
              tokens across cards and overlays.
            </p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Spacing bars */}
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Spacing Scale</CardTitle>
                <CardDescription>
                  Standard gap and padding increments.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                {SPACING_TOKENS.map((item) => (
                  <div key={item.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <code className="font-mono font-medium text-foreground">
                        {item.label}
                      </code>
                      <span className="text-muted-foreground">{item.value}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-muted">
                      <div
                        className={`h-2.5 rounded-full bg-primary ${item.barClass}`}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Border radius */}
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Border Radius</CardTitle>
                <CardDescription>
                  Derived from the Warm Stone <code>--radius</code> token.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 pt-5 sm:grid-cols-3 lg:grid-cols-2">
                {RADIUS_TOKENS.map((item) => (
                  <div
                    key={item.label}
                    className={`flex h-16 flex-col items-center justify-center border bg-muted/30 text-center ${item.radiusClass}`}
                  >
                    <code className="font-mono text-xs text-foreground">
                      {item.label}
                    </code>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Shadows / Elevation */}
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Elevation &amp; Shadows</CardTitle>
                <CardDescription>
                  Light, restrained surface shadows.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                {SHADOW_TOKENS.map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center justify-between rounded-lg border bg-card px-4 py-3.5 ${item.shadowClass}`}
                  >
                    <code className="font-mono text-xs font-medium text-foreground">
                      {item.label}
                    </code>
                    <span className="text-xs text-muted-foreground">
                      Surface card
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator />

        {/* Data Display & Tables */}
        <section id="data-display" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Data Display &amp; Tables
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              KPI metric cards and a management <code>Table</code> paired with{" "}
              <code>TableToolbar</code> and <code>PaginationControls</code>.
            </p>
          </div>

          {/* KPI stat cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-start justify-between pt-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Today&apos;s Orders
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
                    128
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    +14% vs. yesterday
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LuReceipt className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start justify-between pt-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Revenue (Today)
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-primary">
                    ₱42,680.00
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Net sales across all channels
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LuClipboardList className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start justify-between pt-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Active Tables
                  </p>
                  <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground">
                    11 / 16
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    5 tables ready for seating
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <LuUsers className="h-5 w-5" aria-hidden="true" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Orders table */}
          <Card>
            <CardHeader className="border-b bg-muted/20 pb-4">
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>
                Sample management table with URL-synced toolbar and pagination.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <Suspense
                fallback={
                  <div className="h-9 w-full rounded-md bg-muted/50" />
                }
              >
                <TableToolbar
                  searchPlaceholder="Search orders..."
                  searchAriaLabel="Search sample orders"
                  filters={[
                    {
                      key: "status",
                      label: "Status",
                      options: [
                        { value: "pending", label: "Pending" },
                        { value: "active", label: "Preparing" },
                        { value: "success", label: "Completed" },
                        { value: "danger", label: "Cancelled" },
                      ],
                    },
                  ]}
                />
              </Suspense>

              <div className="overflow-hidden rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead>Order #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {SAMPLE_ORDERS.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-medium tabular-nums">
                          {order.id}
                        </TableCell>
                        <TableCell className="font-medium text-foreground">
                          {order.customer}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {order.type}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            status={order.status}
                            label={order.statusLabel}
                          />
                        </TableCell>
                        <TableCell className="text-right font-mono font-medium tabular-nums text-foreground">
                          {order.total}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <PaginationControls
                meta={SAMPLE_PAGINATION.meta}
                pathname="/design-system"
                itemLabel="orders"
              />
            </CardContent>
          </Card>

          {/* Table States */}
          <div className="space-y-4 pt-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Table States
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Standard loading, empty, filtered, error, and per-row pending
                states for management tables.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Loading */}
              <Card className="lg:col-span-2">
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">Loading</CardTitle>
                  <CardDescription>
                    Real table header with <code>Skeleton</code> rows while data
                    is being fetched.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead>Order #</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Channel</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {[1, 2, 3].map((row) => (
                          <TableRow key={row}>
                            <TableCell>
                              <Skeleton className="h-4 w-16" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-32" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-4 w-24" />
                            </TableCell>
                            <TableCell>
                              <Skeleton className="h-5 w-20 rounded-full" />
                            </TableCell>
                            <TableCell className="text-right">
                              <Skeleton className="ml-auto h-4 w-16" />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Empty (no data yet) */}
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">
                    Empty (No Data Yet)
                  </CardTitle>
                  <CardDescription>
                    First-time view before any records are created.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <EmptyState
                    icon={<LuInbox className="h-6 w-6" />}
                    title="No records yet"
                    description="Create your first record to start managing it here."
                    action={
                      <Button>
                        <LuPlus data-icon="inline-start" aria-hidden="true" />
                        Create
                      </Button>
                    }
                  />
                </CardContent>
              </Card>

              {/* No search results */}
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">No Search Results</CardTitle>
                  <CardDescription>
                    Shown when search or filter criteria match zero rows.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <EmptyState
                    icon={<LuSearchX className="h-6 w-6" />}
                    title="No search results"
                    description="No records matched your current search or filters."
                    action={
                      <Button variant="outline">
                        <LuRefreshCw
                          data-icon="inline-start"
                          aria-hidden="true"
                        />
                        Clear filters
                      </Button>
                    }
                  />
                </CardContent>
              </Card>

              {/* Error */}
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">Error</CardTitle>
                  <CardDescription>
                    Inline failure state with a retry action inside the table
                    card.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/30 bg-card/50 px-6 py-12 text-center">
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <LuTriangleAlert className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h4 className="text-base font-semibold text-foreground">
                      Could not load records
                    </h4>
                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                      Something went wrong while fetching this table. Please try
                      again.
                    </p>
                    <Button variant="outline" className="mt-5">
                      <LuRefreshCw
                        data-icon="inline-start"
                        aria-hidden="true"
                      />
                      Try again
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Per-row pending action */}
              <Card>
                <CardHeader className="border-b bg-muted/20 pb-4">
                  <CardTitle className="text-base">
                    Per-Row Pending Action
                  </CardTitle>
                  <CardDescription>
                    Track pending state per row ID so only the active row is
                    disabled.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5">
                  <div className="overflow-hidden rounded-lg border">
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-muted/30">
                          <TableHead>Order #</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {SAMPLE_ORDERS.slice(0, 3).map((order, index) => {
                          const isPending = index === 1;
                          return (
                            <TableRow key={order.id}>
                              <TableCell className="font-mono text-xs font-medium tabular-nums">
                                {order.id}
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  status={order.status}
                                  label={order.statusLabel}
                                />
                              </TableCell>
                              <TableCell className="text-right">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  disabled={isPending}
                                >
                                  {isPending ? (
                                    <>
                                      <LuLoaderCircle
                                        data-icon="inline-start"
                                        className="animate-spin"
                                        aria-hidden="true"
                                      />
                                      Updating...
                                    </>
                                  ) : (
                                    "Mark ready"
                                  )}
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Row status switch */}
              <TableStatusSwitchShowcase />
            </div>
          </div>
        </section>

        <Separator />

        {/* Interactive Overlays */}
        <section id="overlays" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Interactive Overlays
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Live <code>Dialog</code> previews following the{" "}
              <code>ui-patterns</code> modal layout.
            </p>
          </div>
          <OverlaysShowcase />
        </section>

        <Separator />

        {/* Navigation Patterns */}
        <section id="navigation" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Navigation Patterns
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Sidebar link states and accessible breadcrumb hierarchy.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Sidebar link states */}
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Sidebar Link States</CardTitle>
                <CardDescription>
                  Default, hover, and active navigation styles using{" "}
                  <code>bg-sidebar</code> tokens.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <nav
                  aria-label="Sample sidebar navigation"
                  className="space-y-1.5 rounded-lg border bg-sidebar p-3"
                >
                  <div className="flex items-center justify-between rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground shadow-xs">
                    <span className="flex items-center gap-2.5">
                      <LuLayoutDashboard className="h-4 w-4" aria-hidden="true" />
                      Dashboard
                    </span>
                    <span className="text-[11px] opacity-80">Active</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-sidebar-accent px-3 py-2 text-sm font-medium text-sidebar-accent-foreground">
                    <span className="flex items-center gap-2.5">
                      <LuUtensils className="h-4 w-4" aria-hidden="true" />
                      Menu Catalog
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Hover
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
                    <span className="flex items-center gap-2.5">
                      <LuSettings className="h-4 w-4" aria-hidden="true" />
                      Settings
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      Default
                    </span>
                  </div>
                </nav>
              </CardContent>
            </Card>

            {/* Breadcrumbs */}
            <Card>
              <CardHeader className="border-b bg-muted/20 pb-4">
                <CardTitle className="text-base">Breadcrumb Trail</CardTitle>
                <CardDescription>
                  Accessible <code>&lt;nav aria-label=&quot;Breadcrumb&quot;&gt;</code>{" "}
                  pattern for nested admin pages.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                <div className="rounded-lg border bg-card/50 p-4">
                  <nav aria-label="Breadcrumb">
                    <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                      <li>
                        <a
                          href="#navigation"
                          className="transition-colors hover:text-foreground"
                        >
                          Admin
                        </a>
                      </li>
                      <li aria-hidden="true">
                        <LuChevronRight className="h-3.5 w-3.5" />
                      </li>
                      <li>
                        <a
                          href="#navigation"
                          className="transition-colors hover:text-foreground"
                        >
                          Menu Catalog
                        </a>
                      </li>
                      <li aria-hidden="true">
                        <LuChevronRight className="h-3.5 w-3.5" />
                      </li>
                      <li aria-current="page" className="font-medium text-foreground">
                        Pork Sisig Silog
                      </li>
                    </ol>
                  </nav>
                </div>
                <p className="text-xs text-muted-foreground">
                  The current page uses <code>aria-current=&quot;page&quot;</code>{" "}
                  and <code>text-foreground</code> for clear orientation.
                </p>
              </CardContent>
            </Card>
          </div>
          <HeaderMenuShowcase />
          <ShadcnSidebarShowcase />
          <NestedSidebarShowcase />
        </section>

        <Separator />

        {/* Form Validation & States */}
        <section id="form-validation" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Form Validation &amp; States
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Default, disabled, helper text, and inline error states side by
              side.
            </p>
          </div>
          <Card>
            <CardContent className="grid gap-6 pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Default */}
              <div className="space-y-2">
                <Label htmlFor="val-default">Default</Label>
                <Input
                  id="val-default"
                  placeholder="Enter dish name"
                  defaultValue="Chicken Inasal"
                />
                <p className="text-xs text-muted-foreground">
                  Standard interactive field.
                </p>
              </div>

              {/* Disabled */}
              <div className="space-y-2">
                <Label htmlFor="val-disabled" className="text-muted-foreground">
                  Disabled
                </Label>
                <Input
                  id="val-disabled"
                  value="KSN-2048"
                  disabled
                  readOnly
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  Read-only system identifier.
                </p>
              </div>

              {/* Helper text */}
              <div className="space-y-2">
                <Label htmlFor="val-helper">With Helper Text</Label>
                <Input
                  id="val-helper"
                  defaultValue="185.00"
                  aria-describedby="val-helper-desc"
                  className="font-mono tabular-nums"
                />
                <p
                  id="val-helper-desc"
                  className="text-xs text-muted-foreground"
                >
                  VAT-inclusive price in Philippine Peso (₱).
                </p>
              </div>

              {/* Inline error */}
              <div className="space-y-2">
                <Label htmlFor="val-error" className="text-destructive">
                  Inline Error
                </Label>
                <Input
                  id="val-error"
                  defaultValue="-50"
                  aria-invalid="true"
                  aria-describedby="val-error-msg"
                  className="font-mono tabular-nums"
                />
                <p
                  id="val-error-msg"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-medium text-destructive"
                >
                  <LuCircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Price must be greater than ₱0.00.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Do's & Don'ts */}
        <section id="dos-donts" className="space-y-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              Do&apos;s &amp; Don&apos;ts
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Practical guidelines for keeping Kusina Central consistent and
              accessible.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Do */}
            <Card className="border-primary/30">
              <CardHeader className="border-b bg-primary/5 pb-4">
                <div className="flex items-center gap-2 text-primary">
                  <LuCheck className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-base">Do</CardTitle>
                </div>
                <CardDescription>
                  Follow semantic tokens and tabular numeric styling.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5 text-sm">
                <div className="rounded-lg border bg-card/50 p-3.5">
                  <p className="font-medium text-foreground">
                    Use semantic surface and brand tokens
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Apply <code>bg-primary</code>, <code>bg-card</code>, and{" "}
                    <code>text-muted-foreground</code> so light and dark modes
                    stay balanced.
                  </p>
                  <div className="mt-3">
                    <Button size="sm">Place Order</Button>
                  </div>
                </div>
                <div className="rounded-lg border bg-card/50 p-3.5">
                  <p className="font-medium text-foreground">
                    Format PHP prices with tabular monospace
                  </p>
                  <p className="mt-1 font-mono text-base font-bold tabular-nums text-primary">
                    ₱1,245.00
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    <code>font-mono tabular-nums</code> keeps columns aligned in
                    tables and receipts.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Don't */}
            <Card className="border-destructive/30">
              <CardHeader className="border-b bg-destructive/5 pb-4">
                <div className="flex items-center gap-2 text-destructive">
                  <LuX className="h-5 w-5" aria-hidden="true" />
                  <CardTitle className="text-base">Don&apos;t</CardTitle>
                </div>
                <CardDescription>
                  Avoid hardcoded colors, misaligned numbers, and heavy accents.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-5 text-sm">
                <div className="rounded-lg border bg-card/50 p-3.5">
                  <p className="font-medium text-foreground">
                    Don&apos;t hardcode raw hex or gray utility classes
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Avoid classes like <code>bg-gray-100</code>,{" "}
                    <code>text-slate-500</code>, or inline hex values that
                    break dark mode contrast.
                  </p>
                </div>
                <div className="rounded-lg border bg-card/50 p-3.5">
                  <p className="font-medium text-foreground">
                    Don&apos;t render prices in plain proportional text
                  </p>
                  <p className="mt-1 text-base font-normal text-muted-foreground">
                    ₱1,245.00 / ₱99.00
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Without <code>font-mono tabular-nums</code>, decimals jitter
                    and scan poorly in lists.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
}
