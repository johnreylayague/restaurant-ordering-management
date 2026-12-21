"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  LuBell,
  LuChevronDown,
  LuChevronRight,
  LuChevronsUpDown,
  LuCircleAlert,
  LuCircleCheck,
  LuClipboardList,
  LuInfo,
  LuLayoutDashboard,
  LuLayoutGrid,
  LuLoaderCircle,
  LuLogOut,
  LuMenu,
  LuPackage,
  LuPlus,
  LuSearch,
  LuSettings,
  LuShieldCheck,
  LuTrash2,
  LuTriangleAlert,
  LuUser,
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/shared/status-badge";

const CATEGORY_OPTIONS = [
  { value: "rice-meals", label: "Rice Meals" },
  { value: "pulutan", label: "Pulutan & Starters" },
  { value: "noodles", label: "Noodles & Pancit" },
  { value: "drinks", label: "Drinks & Desserts" },
] as const;

export function FormControlsShowcase() {
  const [category, setCategory] = useState<string>("rice-meals");
  const [isFeatured, setIsFeatured] = useState<boolean>(true);
  const [isSpicy, setIsSpicy] = useState<boolean>(false);

  const selectedLabel =
    CATEGORY_OPTIONS.find((option) => option.value === category)?.label ??
    "Select a category";

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Text inputs */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base">Inputs & Textarea</CardTitle>
          <CardDescription>
            Standard text fields, disabled state, and multi-line notes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-5">
          <div className="space-y-2">
            <Label htmlFor="ds-dish-name">Dish Name</Label>
            <Input
              id="ds-dish-name"
              placeholder="e.g. Chicken Adobo Rice Bowl"
              defaultValue="Pork Sisig Silog"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ds-disabled">Disabled Field</Label>
            <Input
              id="ds-disabled"
              value="Auto-generated SKU: KSN-1042"
              disabled
              readOnly
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ds-description">Description</Label>
            <Textarea
              id="ds-description"
              placeholder="Describe ingredients, allergens, or serving notes..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Select and checkboxes */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base">Select & Checkboxes</CardTitle>
          <CardDescription>
            Base UI select with resolved label and accessible checkboxes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-5">
          <div className="space-y-2">
            <Label htmlFor="ds-category">Menu Category</Label>
            <Select
              value={category}
              onValueChange={(value) => {
                if (typeof value === "string") setCategory(value);
              }}
            >
              <SelectTrigger id="ds-category" className="w-full">
                <SelectValue>{selectedLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {CATEGORY_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-3 rounded-lg border bg-card/50 p-4">
            <p className="text-sm font-medium text-foreground">
              Display Options
            </p>
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="ds-featured"
                checked={isFeatured}
                onCheckedChange={(checked) => setIsFeatured(Boolean(checked))}
              />
              <Label htmlFor="ds-featured" className="font-normal">
                Feature on customer homepage
              </Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox
                id="ds-spicy"
                checked={isSpicy}
                onCheckedChange={(checked) => setIsSpicy(Boolean(checked))}
              />
              <Label htmlFor="ds-spicy" className="font-normal">
                Mark as spicy dish
              </Label>
            </div>
            <div className="flex items-center gap-2.5">
              <Checkbox id="ds-locked" checked disabled />
              <Label
                htmlFor="ds-locked"
                className="font-normal text-muted-foreground"
              >
                Required inventory tracking (disabled)
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function TabsShowcase() {
  return (
    <Tabs defaultValue="service" className="space-y-6">
      {/* Floating Pill Tab Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            Hospitality Bento Tabs
          </h3>
          <p className="text-xs text-muted-foreground">
            Warm stone floating switcher paired with an asymmetric bento layout.
          </p>
        </div>

        <TabsList className="inline-flex h-auto max-w-full flex-wrap items-center gap-1 rounded-full border border-border/70 bg-muted/40 p-1.5 group-data-horizontal/tabs:h-auto">
          <TabsTrigger
            value="service"
            className="group/tab flex-none cursor-pointer gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
          >
            <LuLayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Service</span>
            <span className="rounded-full bg-background px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground transition-colors group-data-active/tab:bg-primary-foreground/20 group-data-active/tab:text-primary-foreground">
              14
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="menu"
            className="group/tab flex-none cursor-pointer gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
          >
            <LuUtensils className="h-4 w-4" aria-hidden="true" />
            <span>Menu</span>
            <span className="rounded-full bg-background px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground transition-colors group-data-active/tab:bg-primary-foreground/20 group-data-active/tab:text-primary-foreground">
              48
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="group/tab flex-none cursor-pointer gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
          >
            <LuClipboardList className="h-4 w-4" aria-hidden="true" />
            <span>Orders</span>
            <span className="rounded-full bg-background px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground transition-colors group-data-active/tab:bg-primary-foreground/20 group-data-active/tab:text-primary-foreground">
              6
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="settings"
            className="group/tab flex-none cursor-pointer gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-sm dark:data-active:bg-primary dark:data-active:text-primary-foreground"
          >
            <LuSettings className="h-4 w-4" aria-hidden="true" />
            <span>Settings</span>
          </TabsTrigger>
        </TabsList>
      </div>

      {/* Service Bento View */}
      <TabsContent value="service" className="mt-0">
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Hero Spotlight Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                Lunch Service · Live
              </span>
              <h4 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Dining room pacing is calm and ahead of target.
              </h4>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Fourteen active tickets are flowing across dine-in, pickup, and
                delivery with kitchen turnaround holding comfortably under 15
                minutes.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Today&apos;s Revenue
                </p>
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-primary">
                  ₱18,450.00
                </p>
              </div>
              <Button variant="outline" size="sm" className="w-fit rounded-full">
                Open Floor View
                <LuChevronRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Right Micro-Cards */}
          <div className="grid gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-accent/50 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-accent-foreground/80">
                    Peak Hour Lift
                  </p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-accent-foreground">
                    +12.4%
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary">
                  <LuUsers className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 text-xs text-accent-foreground/80">
                Compared to last Tuesday lunch window (11:30 AM – 2:00 PM).
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LuClipboardList className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Active Channels
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Updated 12:14 PM
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Dine-in tables</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    8 active
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Counter pickup</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    4 ready
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Delivery riders</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    2 en route
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Menu Bento View */}
      <TabsContent value="menu" className="mt-0">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                Catalog Overview
              </span>
              <h4 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                48 curated dishes across 6 seasonal categories.
              </h4>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Pricing, allergens, and availability stay synchronized across
                the customer portal, POS terminal, and kitchen display.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Average Dish Price
                </p>
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-primary">
                  ₱245.00
                </p>
              </div>
              <Button variant="outline" size="sm" className="w-fit rounded-full">
                Manage Menu
                <LuChevronRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-accent/50 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-accent-foreground/80">
                    Top Seller Today
                  </p>
                  <p className="text-lg font-semibold text-accent-foreground">
                    Pork Sisig Silog
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary">
                  <LuUtensils className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 font-mono text-xs font-medium tabular-nums text-accent-foreground/80">
                32 orders · ₱245.00 each
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LuPackage className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Catalog Status
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Live availability
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Published</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    44 dishes
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Draft review</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    3 dishes
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Sold out</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    1 dish
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Orders Bento View */}
      <TabsContent value="orders" className="mt-0">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                Kitchen Queue
              </span>
              <h4 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Six tickets in prep with zero delayed stations.
              </h4>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Grill and hot kitchen stations are balanced. Average ticket
                completion stays steady at 12 minutes from order confirmation.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Open Ticket Value
                </p>
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-primary">
                  ₱4,320.00
                </p>
              </div>
              <Button variant="outline" size="sm" className="w-fit rounded-full">
                View Queue
                <LuChevronRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-accent/50 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-accent-foreground/80">
                    Average Prep Time
                  </p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-accent-foreground">
                    12 min
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary">
                  <LuCircleCheck className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 text-xs text-accent-foreground/80">
                3 minutes faster than the 15-minute service target.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LuClipboardList className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Next Up
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Priority tickets
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    #ORD-1048
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    ₱690.00
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="font-mono text-xs text-muted-foreground">
                    #ORD-1049
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    ₱1,240.00
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">
                    #ORD-1050
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    ₱420.00
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>

      {/* Settings Bento View */}
      <TabsContent value="settings" className="mt-0">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
                Store Configuration
              </span>
              <h4 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Operating hours, fees, and checkout defaults.
              </h4>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                Keep Philippine Peso tax rates, delivery charges, and service
                windows consistent across all portals from one place.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Standard Delivery Fee
                </p>
                <p className="font-mono text-3xl font-bold tracking-tight tabular-nums text-primary">
                  ₱65.00
                </p>
              </div>
              <Button variant="outline" size="sm" className="w-fit rounded-full">
                Edit Settings
                <LuChevronRight data-icon="inline-end" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="grid gap-4 lg:col-span-5">
            <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-accent/50 p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-accent-foreground/80">
                    Store Hours
                  </p>
                  <p className="font-mono text-xl font-bold tabular-nums text-accent-foreground">
                    10:00 AM – 10:00 PM
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-background/80 text-primary">
                  <LuSettings className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-4 text-xs text-accent-foreground/80">
                Asia/Manila timezone · Open daily
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Active Rules
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Server-verified
                  </p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">VAT rate</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    12%
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Currency</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    PHP (₱)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Service charge</span>
                  <span className="font-mono font-semibold tabular-nums text-foreground">
                    10%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}

export function OverlaysShowcase() {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Standard form modal */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base">Standard Form Modal</CardTitle>
          <CardDescription>
            <code>sm:max-w-2xl</code> dialog with tinted header, grouped body
            sections, and anchored footer.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <Dialog open={formOpen} onOpenChange={setFormOpen}>
            <DialogTrigger render={<Button />}>
              <LuPlus data-icon="inline-start" aria-hidden="true" />
              Open Form Modal
            </DialogTrigger>
            <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
              {/* Header */}
              <DialogHeader className="border-b bg-muted/20 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <LuUtensils className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <DialogTitle>Add Menu Dish</DialogTitle>
                    <DialogDescription className="mt-1">
                      Create a new dish entry for the Kusina Central catalog.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Body */}
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Dish Details
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="modal-dish-name">Dish Name</Label>
                    <Input
                      id="modal-dish-name"
                      placeholder="e.g. Sinigang na Baboy"
                      defaultValue="Beef Kare-Kare"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="modal-dish-price">Price (PHP)</Label>
                    <Input
                      id="modal-dish-price"
                      className="font-mono tabular-nums"
                      defaultValue="345.00"
                    />
                  </div>
                </div>

                <div className="space-y-4 rounded-lg border bg-card/50 p-4">
                  <p className="text-sm font-medium text-foreground">
                    Kitchen Notes
                  </p>
                  <div className="space-y-2">
                    <Label htmlFor="modal-dish-notes">Description</Label>
                    <Textarea
                      id="modal-dish-notes"
                      rows={3}
                      placeholder="Include allergen or serving notes..."
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="button" onClick={() => setFormOpen(false)}>
                  Save Dish
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Delete confirmation modal */}
      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <CardTitle className="text-base">Delete Confirmation</CardTitle>
          <CardDescription>
            Compact <code>sm:max-w-md</code> destructive confirmation dialog.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger render={<Button variant="destructive" />}>
              <LuTrash2 data-icon="inline-start" aria-hidden="true" />
              Open Delete Dialog
            </DialogTrigger>
            <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-md">
              {/* Header */}
              <DialogHeader className="border-b bg-muted/20 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                    <LuTriangleAlert className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <DialogTitle>Remove Dish?</DialogTitle>
                    <DialogDescription className="mt-1">
                      This action cannot be undone.
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to remove{" "}
                  <span className="font-medium text-foreground">
                    Beef Kare-Kare
                  </span>{" "}
                  from the active menu? Existing order records will remain
                  intact.
                </p>
              </div>

              {/* Footer */}
              <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeleteOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setDeleteOpen(false)}
                >
                  Delete Dish
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}

const SIDEBAR_GROUPS = [
  {
    id: "orders",
    label: "Orders",
    icon: LuClipboardList,
    children: [
      { id: "active-orders", label: "Active Orders" },
      { id: "order-history", label: "Order History" },
      { id: "kitchen-display", label: "Kitchen Display" },
    ],
  },
  {
    id: "menu",
    label: "Menu & Catalog",
    icon: LuUtensils,
    children: [
      { id: "dishes", label: "Dishes" },
      { id: "categories", label: "Categories" },
      { id: "modifiers", label: "Add-ons & Modifiers" },
    ],
  },
  {
    id: "settings",
    label: "Settings & Access",
    icon: LuSettings,
    children: [
      { id: "staff-roles", label: "Staff & Roles" },
      { id: "store-hours", label: "Store Hours" },
      { id: "audit-log", label: "Audit Log" },
    ],
  },
] as const;

type HeaderNavLeaf = {
  id: string;
  label: string;
};

type HeaderNavChild = {
  id: string;
  label: string;
  children?: readonly HeaderNavLeaf[];
};

type HeaderNavItem = {
  id: string;
  label: string;
  children: readonly HeaderNavChild[] | null;
};

const HEADER_NAV_ITEMS: readonly HeaderNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    children: null,
  },
  {
    id: "menu",
    label: "Menu",
    children: [
      {
        id: "menu-dishes",
        label: "Dishes",
        children: [
          { id: "menu-dishes-main", label: "Main Course" },
          { id: "menu-dishes-appetizers", label: "Appetizers" },
          { id: "menu-dishes-beverages", label: "Beverages" },
          { id: "menu-dishes-desserts", label: "Desserts" },
        ],
      },
      { id: "menu-categories", label: "Categories" },
      { id: "menu-modifiers", label: "Modifiers" },
    ],
  },
  {
    id: "orders",
    label: "Orders",
    children: [
      {
        id: "orders-live",
        label: "Live Queue",
        children: [
          { id: "orders-live-dine-in", label: "Dine-In" },
          { id: "orders-live-takeout", label: "Takeout" },
          { id: "orders-live-delivery", label: "Delivery" },
        ],
      },
      { id: "orders-history", label: "History" },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    children: null,
  },
];

function isChildActive(child: HeaderNavChild, activeItem: string): boolean {
  if (child.id === activeItem) return true;
  return child.children?.some((sub) => sub.id === activeItem) ?? false;
}

export function HeaderMenuShowcase() {
  const [activeItem, setActiveItem] = useState<string>("dashboard");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>("menu");
  const [mobileExpandedSub, setMobileExpandedSub] = useState<string | null>(
    "menu-dishes",
  );

  function handleSelectItem(itemId: string) {
    setActiveItem(itemId);
    setOpenDropdown(null);
    setOpenSubmenu(null);
    setMobileMenuOpen(false);
  }

  function handleToggleDropdown(id: string) {
    setOpenSubmenu(null);
    setOpenDropdown((prev) => (prev === id ? null : id));
  }

  return (
    <Card className="overflow-visible">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-base">Header Menu Navigation</CardTitle>
        <CardDescription>
          Horizontal top navbar with multi-level dropdown menus, quick actions,
          profile badge, and a collapsible mobile menu.
        </CardDescription>
      </CardHeader>
      <CardContent className="overflow-visible pt-5">
        <div className="overflow-visible rounded-lg border border-border bg-background">
          {/* Top bar */}
          <header className="relative z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <LuUtensils className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-foreground">
                Kusina Central
              </span>
            </div>

            {/* Desktop links */}
            <nav
              aria-label="Sample header navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {HEADER_NAV_ITEMS.map((item) => {
                if (!item.children) {
                  const isActive = activeItem === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleSelectItem(item.id)}
                      className={`cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                }

                const isOpen = openDropdown === item.id;
                const isSelfOrChildActive =
                  activeItem === item.id ||
                  item.children.some((child) =>
                    isChildActive(child, activeItem),
                  );
                const dropdownId = `ds-header-menu-${item.id}`;

                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => {
                      setOpenSubmenu(null);
                      setOpenDropdown(item.id);
                    }}
                    onMouseLeave={() => {
                      setOpenSubmenu(null);
                      setOpenDropdown(null);
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        setOpenSubmenu(null);
                        setOpenDropdown(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setOpenSubmenu(null);
                        setOpenDropdown(null);
                      }
                    }}
                  >
                    <button
                      type="button"
                      aria-current={activeItem === item.id ? "page" : undefined}
                      aria-expanded={isOpen}
                      aria-controls={dropdownId}
                      onFocus={() => {
                        setOpenSubmenu(null);
                        setOpenDropdown(item.id);
                      }}
                      onClick={() => handleSelectItem(item.id)}
                      className={`flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isSelfOrChildActive
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      <span>{item.label}</span>
                      <LuChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen ? (
                      <div className="absolute left-0 top-full z-50 pt-1.5">
                        <div
                          id={dropdownId}
                          role="menu"
                          className="w-48 rounded-lg border border-border bg-card p-1 shadow-md"
                        >
                          {item.children.map((child) => {
                            if (!child.children) {
                              const isActive = activeItem === child.id;
                              return (
                                <button
                                  key={child.id}
                                  type="button"
                                  role="menuitem"
                                  aria-current={isActive ? "page" : undefined}
                                  onClick={() => handleSelectItem(child.id)}
                                  className={`flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    isActive
                                      ? "bg-accent font-medium text-accent-foreground"
                                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                  }`}
                                >
                                  {child.label}
                                </button>
                              );
                            }

                            const isSubOpen = openSubmenu === child.id;
                            const hasActiveSub = isChildActive(
                              child,
                              activeItem,
                            );
                            const submenuId = `ds-header-submenu-${child.id}`;

                            return (
                              <div
                                key={child.id}
                                className="relative"
                                onMouseEnter={() => setOpenSubmenu(child.id)}
                                onMouseLeave={() => setOpenSubmenu(null)}
                              >
                                <button
                                  type="button"
                                  role="menuitem"
                                  aria-current={
                                    activeItem === child.id ? "page" : undefined
                                  }
                                  aria-expanded={isSubOpen}
                                  aria-controls={submenuId}
                                  onFocus={() => setOpenSubmenu(child.id)}
                                  onClick={() => handleSelectItem(child.id)}
                                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    hasActiveSub
                                      ? "bg-accent font-medium text-accent-foreground"
                                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                  }`}
                                >
                                  <span>{child.label}</span>
                                  <LuChevronRight
                                    className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                  />
                                </button>

                                {isSubOpen ? (
                                  <div className="absolute left-full top-0 z-50 pl-1">
                                    <div
                                      id={submenuId}
                                      role="menu"
                                      className="w-44 rounded-lg border border-border bg-card p-1 shadow-md"
                                    >
                                      {child.children.map((sub) => {
                                        const isSubActive =
                                          activeItem === sub.id;
                                        return (
                                          <button
                                            key={sub.id}
                                            type="button"
                                            role="menuitem"
                                            aria-current={
                                              isSubActive ? "page" : undefined
                                            }
                                            onClick={() =>
                                              handleSelectItem(sub.id)
                                            }
                                            className={`flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                              isSubActive
                                                ? "bg-accent font-medium text-accent-foreground"
                                                : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                            }`}
                                          >
                                            {sub.label}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Search menu"
                className="cursor-pointer text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <LuSearch className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Notifications"
                className="relative cursor-pointer text-foreground hover:bg-accent hover:text-accent-foreground"
              >
                <LuBell className="h-4 w-4" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary"
                />
              </Button>

              {/* Profile dropdown */}
              <div
                className="relative"
                onMouseEnter={() => {
                  if (window.innerWidth >= 1024) {
                    setOpenSubmenu(null);
                    setOpenDropdown("profile");
                  }
                }}
                onMouseLeave={() => {
                  if (window.innerWidth >= 1024) {
                    setOpenDropdown(null);
                  }
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) {
                    setOpenDropdown(null);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setOpenDropdown(null);
                  }
                }}
              >
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={openDropdown === "profile"}
                  aria-controls="ds-header-profile-menu"
                  onFocus={() => {
                    if (window.innerWidth >= 1024) {
                      setOpenSubmenu(null);
                      setOpenDropdown("profile");
                    }
                  }}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      handleToggleDropdown("profile");
                    }
                  }}
                  className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                    MS
                  </span>
                  <span className="hidden sm:inline">Maria S.</span>
                </button>
                {openDropdown === "profile" ? (
                  <div className="absolute right-0 top-full z-50 pt-1.5">
                    <div
                      id="ds-header-profile-menu"
                      role="menu"
                      className="w-44 rounded-lg border border-border bg-card p-1 shadow-md"
                    >
                      <div className="border-b border-border px-3 py-2">
                        <p className="text-xs font-semibold text-foreground">
                          Maria Santos
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Store Manager
                        </p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className="mt-1 flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Profile &amp; Settings
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => setOpenDropdown(null)}
                        className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Mobile menu toggle */}
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="ds-header-mobile-menu"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="cursor-pointer lg:hidden"
              >
                {mobileMenuOpen ? (
                  <LuX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <LuMenu className="h-4 w-4" aria-hidden="true" />
                )}
              </Button>
            </div>
          </header>

          {/* Mobile menu */}
          {mobileMenuOpen ? (
            <nav
              id="ds-header-mobile-menu"
              aria-label="Sample mobile header navigation"
              className="space-y-1 border-b border-border bg-card p-3 lg:hidden"
            >
              {HEADER_NAV_ITEMS.map((item) => {
                if (!item.children) {
                  const isActive = activeItem === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => handleSelectItem(item.id)}
                      className={`flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                        isActive
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "text-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                }

                const isExpanded = mobileExpanded === item.id;
                const isSelfActive = activeItem === item.id;
                const hasActiveChild = item.children.some((child) =>
                  isChildActive(child, activeItem),
                );
                const mobilePanelId = `ds-header-mobile-group-${item.id}`;

                return (
                  <div key={item.id} className="space-y-1">
                    <div
                      className={`flex w-full items-center gap-1 rounded-md transition-colors ${
                        isSelfActive
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : hasActiveChild
                            ? "bg-accent text-accent-foreground"
                            : "text-foreground hover:bg-accent hover:text-accent-foreground"
                      }`}
                    >
                      <button
                        type="button"
                        aria-current={isSelfActive ? "page" : undefined}
                        onClick={() => handleSelectItem(item.id)}
                        className="flex-1 cursor-pointer rounded-md px-3 py-2 text-left text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {item.label}
                      </button>
                      <button
                        type="button"
                        aria-label={
                          isExpanded
                            ? `Collapse ${item.label} submenu`
                            : `Expand ${item.label} submenu`
                        }
                        aria-expanded={isExpanded}
                        aria-controls={mobilePanelId}
                        onClick={() =>
                          setMobileExpanded(isExpanded ? null : item.id)
                        }
                        className="cursor-pointer rounded-md p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <LuChevronDown
                          className={`h-4 w-4 transition-transform ${
                            isSelfActive
                              ? "text-primary-foreground"
                              : "text-muted-foreground"
                          } ${isExpanded ? "rotate-180" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    {isExpanded ? (
                      <div
                        id={mobilePanelId}
                        className="ml-4 space-y-1 border-l border-border pl-3"
                      >
                        {item.children.map((child) => {
                          if (!child.children) {
                            const isActive = activeItem === child.id;
                            return (
                              <button
                                key={child.id}
                                type="button"
                                aria-current={isActive ? "page" : undefined}
                                onClick={() => handleSelectItem(child.id)}
                                className={`flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                  isActive
                                    ? "bg-primary font-medium text-primary-foreground shadow-xs"
                                    : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                }`}
                              >
                                {child.label}
                              </button>
                            );
                          }

                          const isSubExpanded = mobileExpandedSub === child.id;
                          const isChildSelfActive = activeItem === child.id;
                          const hasActiveSub = isChildActive(child, activeItem);
                          const mobileSubPanelId = `ds-header-mobile-sub-${child.id}`;

                          return (
                            <div key={child.id} className="space-y-1">
                              <div
                                className={`flex w-full items-center gap-1 rounded-md transition-colors ${
                                  isChildSelfActive
                                    ? "bg-primary font-medium text-primary-foreground shadow-xs"
                                    : hasActiveSub
                                      ? "bg-accent font-medium text-accent-foreground"
                                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                }`}
                              >
                                <button
                                  type="button"
                                  aria-current={
                                    isChildSelfActive ? "page" : undefined
                                  }
                                  onClick={() => handleSelectItem(child.id)}
                                  className="flex-1 cursor-pointer rounded-md px-3 py-1.5 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  {child.label}
                                </button>
                                <button
                                  type="button"
                                  aria-label={
                                    isSubExpanded
                                      ? `Collapse ${child.label} submenu`
                                      : `Expand ${child.label} submenu`
                                  }
                                  aria-expanded={isSubExpanded}
                                  aria-controls={mobileSubPanelId}
                                  onClick={() =>
                                    setMobileExpandedSub(
                                      isSubExpanded ? null : child.id,
                                    )
                                  }
                                  className="cursor-pointer rounded-md p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <LuChevronDown
                                    className={`h-3.5 w-3.5 transition-transform ${
                                      isChildSelfActive
                                        ? "text-primary-foreground"
                                        : "text-muted-foreground"
                                    } ${isSubExpanded ? "rotate-180" : ""}`}
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                              {isSubExpanded ? (
                                <div
                                  id={mobileSubPanelId}
                                  className="ml-4 space-y-1 border-l border-border pl-3"
                                >
                                  {child.children.map((sub) => {
                                    const isSubActive = activeItem === sub.id;
                                    return (
                                      <button
                                        key={sub.id}
                                        type="button"
                                        aria-current={
                                          isSubActive ? "page" : undefined
                                        }
                                        onClick={() => handleSelectItem(sub.id)}
                                        className={`flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                          isSubActive
                                            ? "bg-primary font-medium text-primary-foreground shadow-xs"
                                            : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                        }`}
                                      >
                                        {sub.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          ) : null}

          {/* Preview body */}
          <div className="flex min-h-64 flex-wrap items-start justify-between gap-2 px-4 py-4 text-xs text-muted-foreground">
            <span>
              Active route:{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                /{activeItem.replaceAll("-", "/")}
              </code>
            </span>
            <span>Resize below 1024px to preview the tablet and mobile menu.</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function NestedSidebarShowcase() {
  const [expandedGroups, setExpandedGroups] = useState<string[]>([
    "orders",
    "menu",
  ]);
  const [activeItem, setActiveItem] = useState<string>("active-orders");

  function toggleGroup(groupId: string) {
    setExpandedGroups((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId],
    );
  }

  return (
    <Card>
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-base">Nested Sidebar Navigation</CardTitle>
        <CardDescription>
          Collapsible parent groups with keyboard-accessible toggles, indented
          child links, and active parent highlighting.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <nav
          aria-label="Sample nested sidebar navigation"
          className="max-w-sm space-y-1.5 rounded-lg border bg-sidebar p-3"
        >
          {SIDEBAR_GROUPS.map((group) => {
            const Icon = group.icon;
            const isExpanded = expandedGroups.includes(group.id);
            const hasActiveChild = group.children.some(
              (child) => child.id === activeItem,
            );
            const panelId = `ds-sidebar-group-${group.id}`;

            return (
              <div key={group.id} className="space-y-1">
                {/* Parent toggle */}
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={panelId}
                  onClick={() => toggleGroup(group.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    hasActiveChild
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        hasActiveChild ? "text-primary" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span>{group.label}</span>
                  </span>
                  {isExpanded ? (
                    <LuChevronDown
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  ) : (
                    <LuChevronRight
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </button>

                {/* Child links */}
                {isExpanded ? (
                  <div
                    id={panelId}
                    className="ml-5 space-y-1 border-l border-border pl-3"
                  >
                    {group.children.map((child) => {
                      const isActive = activeItem === child.id;
                      return (
                        <button
                          key={child.id}
                          type="button"
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setActiveItem(child.id)}
                          className={`flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isActive
                              ? "bg-primary font-medium text-primary-foreground shadow-xs"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          }`}
                        >
                          {child.label}
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
      </CardContent>
    </Card>
  );
}

const SHADCN_SIDEBAR_SECTIONS = [
  {
    label: "Operations",
    items: [
      {
        id: "dashboard",
        title: "Dashboard",
        icon: LuLayoutDashboard,
      },
      {
        id: "orders",
        title: "Orders",
        icon: LuClipboardList,
        subItems: [
          { id: "orders-live", title: "Live Queue" },
          { id: "orders-kds", title: "Kitchen Display" },
          { id: "orders-history", title: "History" },
        ],
      },
    ],
  },
  {
    label: "Catalog",
    items: [
      {
        id: "menu",
        title: "Menu",
        icon: LuUtensils,
        subItems: [
          { id: "menu-dishes", title: "Dishes" },
          { id: "menu-categories", title: "Categories" },
        ],
      },
      {
        id: "inventory",
        title: "Inventory",
        icon: LuPackage,
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        id: "rbac",
        title: "Staff & RBAC",
        icon: LuShieldCheck,
        subItems: [
          { id: "rbac-roles", title: "Roles" },
          { id: "rbac-groups", title: "Groups" },
        ],
      },
      {
        id: "settings",
        title: "Settings",
        icon: LuSettings,
      },
    ],
  },
] as const;

export function ShadcnSidebarShowcase() {
  const [activeId, setActiveId] = useState<string>("orders-live");

  return (
    <Card>
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-base">
          Contained shadcn/ui Sidebar
        </CardTitle>
        <CardDescription>
          Real <code>SidebarProvider</code> with{" "}
          <code>collapsible=&quot;icon&quot;</code>, grouped sections, nested{" "}
          <code>Collapsible</code> menus, and a working{" "}
          <code>SidebarTrigger</code>.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="relative h-[520px] overflow-hidden rounded-xl border bg-background">
          <SidebarProvider className="relative h-full min-h-0">
            <Sidebar
              collapsible="icon"
              className="absolute inset-y-0 left-0 h-full"
            >
              {/* Brand header */}
              <SidebarHeader className="border-b border-sidebar-border">
                <div className="flex items-center gap-2.5 px-2 py-1.5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <LuUtensils className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="truncate text-sm font-semibold leading-none text-sidebar-foreground">
                      Kusina Central
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      Admin Portal
                    </p>
                  </div>
                </div>
              </SidebarHeader>

              {/* Grouped navigation */}
              <SidebarContent>
                {SHADCN_SIDEBAR_SECTIONS.map((section) => (
                  <SidebarGroup key={section.label}>
                    <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          const hasSubItems =
                            "subItems" in item && item.subItems.length > 0;

                          if (!hasSubItems) {
                            const isActive = activeId === item.id;
                            return (
                              <SidebarMenuItem key={item.id}>
                                <SidebarMenuButton
                                  tooltip={item.title}
                                  isActive={isActive}
                                  onClick={() => setActiveId(item.id)}
                                  className={
                                    isActive
                                      ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                      : ""
                                  }
                                >
                                  <Icon aria-hidden="true" />
                                  <span>{item.title}</span>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          }

                          const isParentActive = item.subItems.some(
                            (sub) => sub.id === activeId,
                          );

                          return (
                            <Collapsible
                              key={item.id}
                              defaultOpen={
                                item.id === "orders" || item.id === "menu"
                              }
                              className="group/collapsible"
                            >
                              <SidebarMenuItem>
                                <CollapsibleTrigger
                                  render={
                                    <SidebarMenuButton
                                      tooltip={item.title}
                                      className={
                                        isParentActive
                                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                                          : ""
                                      }
                                    />
                                  }
                                >
                                  <Icon aria-hidden="true" />
                                  <span>{item.title}</span>
                                  <LuChevronRight
                                    className="ml-auto transition-transform duration-200 group-data-open/collapsible:rotate-90 group-data-[state=open]/collapsible:rotate-90"
                                    aria-hidden="true"
                                  />
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                  <SidebarMenuSub>
                                    {item.subItems.map((sub) => {
                                      const isSubActive = activeId === sub.id;
                                      return (
                                        <SidebarMenuSubItem key={sub.id}>
                                          <SidebarMenuSubButton
                                            isActive={isSubActive}
                                            onClick={() => setActiveId(sub.id)}
                                            className={
                                              isSubActive
                                                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                                                : ""
                                            }
                                          >
                                            <span>{sub.title}</span>
                                          </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                      );
                                    })}
                                  </SidebarMenuSub>
                                </CollapsibleContent>
                              </SidebarMenuItem>
                            </Collapsible>
                          );
                        })}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </SidebarGroup>
                ))}
              </SidebarContent>

              {/* Profile footer */}
              <SidebarFooter className="border-t border-sidebar-border">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <SidebarMenuButton
                            size="lg"
                            tooltip="Maria Santos"
                            className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                          />
                        }
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                          MS
                        </div>
                        <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                          <span className="truncate text-xs font-semibold text-sidebar-foreground">
                            Maria Santos
                          </span>
                          <span className="truncate text-[11px] text-muted-foreground">
                            maria@kusinacentral.ph
                          </span>
                        </div>
                        <LuChevronsUpDown
                          className="ml-auto h-4 w-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
                          aria-hidden="true"
                        />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        side="right"
                        align="end"
                        sideOffset={8}
                        className="w-56"
                      >
                        <DropdownMenuGroup>
                          <DropdownMenuLabel className="p-0 font-normal">
                            <div className="flex items-center gap-2.5 px-2 py-1.5 text-left">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                                MS
                              </div>
                              <div className="grid min-w-0 flex-1 leading-tight">
                                <span className="truncate text-xs font-semibold text-foreground">
                                  Maria Santos
                                </span>
                                <span className="truncate text-[11px] text-muted-foreground">
                                  maria@kusinacentral.ph
                                </span>
                              </div>
                            </div>
                          </DropdownMenuLabel>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => toast("Opened Account & Profile")}
                        >
                          <LuUser aria-hidden="true" />
                          <span>Account / Profile</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => toast("Opened Settings")}
                        >
                          <LuSettings aria-hidden="true" />
                          <span>Settings</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => toast("Signed out (preview)")}
                        >
                          <LuLogOut aria-hidden="true" />
                          <span>Sign out</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarFooter>
            </Sidebar>

            <SidebarInset className="min-h-0 overflow-hidden bg-background">
              <div className="flex h-12 shrink-0 items-center gap-3 border-b bg-card px-4">
                <SidebarTrigger />
                <div className="h-4 w-px bg-border" aria-hidden="true" />
                <p className="truncate text-sm font-medium text-foreground">
                  Active view:{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                    /{activeId.replaceAll("-", "/")}
                  </code>
                </p>
              </div>
              <div className="flex flex-1 flex-col items-start justify-start gap-3 p-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <LuUsers className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Click the toggle button in the top bar to collapse the
                    sidebar to icons and expand it back.
                  </span>
                </div>
                <div className="grid w-full gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border bg-card/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Sidebar State
                    </p>
                    <p className="mt-1 text-sm font-semibold text-foreground">
                      Collapsible Icon Mode
                    </p>
                  </div>
                  <div className="rounded-lg border bg-card/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Surface Tokens
                    </p>
                    <p className="mt-1 font-mono text-xs text-foreground">
                      bg-sidebar · bg-sidebar-accent · bg-primary
                    </p>
                  </div>
                </div>
              </div>
            </SidebarInset>
          </SidebarProvider>
        </div>
      </CardContent>
    </Card>
  );
}

type StatusRow = {
  id: string;
  name: string;
  isActive: boolean;
};

const INITIAL_STATUS_ROWS: StatusRow[] = [
  { id: "dish-1", name: "Chicken Adobo Silog", isActive: true },
  { id: "dish-2", name: "Pork Sisig Platter", isActive: true },
  { id: "dish-3", name: "Ube Halo-Halo", isActive: false },
];

export function TableStatusSwitchShowcase() {
  const [rows, setRows] = useState<StatusRow[]>(() =>
    INITIAL_STATUS_ROWS.map((row) => ({ ...row })),
  );
  const [pendingIds, setPendingIds] = useState<string[]>([]);

  function handleToggle(rowId: string, nextChecked: boolean) {
    const target = rows.find((row) => row.id === rowId);
    if (!target || pendingIds.includes(rowId)) return;

    setPendingIds((prev) => [...prev, rowId]);

    window.setTimeout(() => {
      setRows((prev) =>
        prev.map((row) =>
          row.id === rowId ? { ...row, isActive: nextChecked } : row,
        ),
      );
      setPendingIds((prev) => prev.filter((id) => id !== rowId));
      toast.success(
        `${target.name} marked ${nextChecked ? "active" : "inactive"}.`,
      );
    }, 350);
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-base">Table Row Status Switch</CardTitle>
        <CardDescription>
          Interactive <code>Switch</code> with per-row pending state and{" "}
          <code>sonner</code> toast confirmation.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30">
                <TableHead>Dish</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Availability</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const isPending = pendingIds.includes(row.id);
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium text-foreground">
                      {row.name}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        status={row.isActive ? "success" : "neutral"}
                        label={row.isActive ? "Active" : "Inactive"}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {isPending ? (
                          <LuLoaderCircle
                            className="h-4 w-4 animate-spin text-muted-foreground"
                            aria-hidden="true"
                          />
                        ) : null}
                        <Switch
                          checked={row.isActive}
                          disabled={isPending}
                          aria-label={`Toggle ${row.name} status`}
                          onCheckedChange={(checked) =>
                            handleToggle(row.id, Boolean(checked))
                          }
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export function ToastShowcase() {
  return (
    <Card>
      <CardHeader className="border-b bg-muted/20 pb-4">
        <CardTitle className="text-base">Toast Notifications</CardTitle>
        <CardDescription>
          Live feedback toasts powered by <code>sonner</code> (mounted globally
          in <code>src/app/layout.tsx</code>).
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3 pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.success("Order saved", {
              description: "Kitchen ticket #KC-1042 has been queued.",
            })
          }
        >
          <LuCircleCheck
            data-icon="inline-start"
            className="text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          Success Toast
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.error("Payment failed", {
              description: "Could not verify the transaction. Please retry.",
            })
          }
        >
          <LuCircleAlert
            data-icon="inline-start"
            className="text-destructive"
            aria-hidden="true"
          />
          Error Toast
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.info("Lunch window active", {
              description: "Estimated delivery lead time is 30–40 minutes.",
            })
          }
        >
          <LuInfo
            data-icon="inline-start"
            className="text-blue-600 dark:text-blue-400"
            aria-hidden="true"
          />
          Info Toast
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() =>
            toast.warning("Low stock alert", {
              description: "Calamansi juice concentrate is down to 3 bottles.",
            })
          }
        >
          <LuTriangleAlert
            data-icon="inline-start"
            className="text-amber-600 dark:text-amber-400"
            aria-hidden="true"
          />
          Warning Toast
        </Button>
      </CardContent>
    </Card>
  );
}
