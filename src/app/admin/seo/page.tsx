import Link from "next/link";
import { LuEyeOff, LuGlobe, LuLock } from "react-icons/lu";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { TableToolbar } from "@/components/shared/table-toolbar";
import { buildPaginatedResult, parsePaginationParams } from "@/lib/pagination";
import {
  hasPermission,
  PERMISSIONS,
} from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { SeoEditDialog } from "@/features/seo/components/seo-edit-dialog";
import type { SeoRouteGroup } from "@/features/seo/constants/seo-routes.constants";
import {
  getRouteMetadata,
  listRouteSeoEntries,
} from "@/features/seo/services/seo.service";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return getRouteMetadata("/admin/seo");
}

interface AdminSeoPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const VALID_GROUPS: readonly SeoRouteGroup[] = [
  "public",
  "cms",
  "customer",
  "auth",
  "staff",
  "admin",
];

const GROUP_LABELS: Record<SeoRouteGroup, string> = {
  public: "Public",
  cms: "CMS",
  customer: "Customer",
  auth: "Auth",
  staff: "Staff",
  admin: "Admin",
};

const GROUP_FILTER_OPTIONS = VALID_GROUPS.map((group) => ({
  value: group,
  label: GROUP_LABELS[group],
}));

function getSingleParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseGroupParam(raw: string | undefined): SeoRouteGroup | "all" {
  if (!raw || raw === "all") {
    return "all";
  }
  return VALID_GROUPS.includes(raw as SeoRouteGroup)
    ? (raw as SeoRouteGroup)
    : "all";
}

export default async function AdminSeoPage({ searchParams }: AdminSeoPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.SEO_VIEW,
    "/admin/seo",
  );

  const canSave = hasPermission(userAccess.permissions, PERMISSIONS.SEO_SAVE);
  const canReset = hasPermission(userAccess.permissions, PERMISSIONS.SEO_RESET);

  const resolvedParams = await searchParams;
  const search = getSingleParam(resolvedParams.q)?.trim() ?? "";
  const group = parseGroupParam(getSingleParam(resolvedParams.group));

  const entries = await listRouteSeoEntries({
    search: search || undefined,
    group,
  });

  const pagination = parsePaginationParams(resolvedParams);
  const pageItems = pagination.isAll
    ? entries
    : entries.slice(pagination.skip, pagination.skip + pagination.take);
  const paginated = buildPaginatedResult(pageItems, entries.length, pagination);

  const hasActiveFilters = Boolean(search || group !== "all");

  return (
    <div className="space-y-6">
      <PageHeader
        title="SEO & Meta Tags"
        description="Manage meta titles, descriptions, social previews, and search indexing rules across all routes."
      />

      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuGlobe className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>Route Metadata Directory</CardTitle>
              <CardDescription>
                Showing {entries.length}{" "}
                {entries.length === 1 ? "route" : "routes"} across built-in
                pages and published CMS pages.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-6">
          <TableToolbar
            searchPlaceholder="Search by route, title, or description..."
            searchAriaLabel="Search SEO routes"
            filters={[
              {
                key: "group",
                label: "Group",
                allLabel: "All groups",
                options: GROUP_FILTER_OPTIONS,
              },
            ]}
          />

          {entries.length === 0 ? (
            <EmptyState
              icon={<LuGlobe className="h-6 w-6" aria-hidden="true" />}
              title={
                hasActiveFilters
                  ? "No matching routes found"
                  : "No routes available"
              }
              description={
                hasActiveFilters
                  ? "Try adjusting your search query or route group filter."
                  : "Routes will appear here once configured."
              }
              action={
                hasActiveFilters ? (
                  <Link
                    href="/admin/seo"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Reset Filters
                  </Link>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead>Group</TableHead>
                    <TableHead className="min-w-[260px]">
                      Active Title &amp; Description
                    </TableHead>
                    <TableHead>Indexing</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.items.map((entry) => {
                    const activeTitle = entry.metaTitle ?? entry.defaultTitle;
                    const activeDescription =
                      entry.metaDescription ?? entry.defaultDescription;

                    return (
                      <TableRow key={entry.path}>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {entry.label}
                          </div>
                          <code className="mt-0.5 inline-block rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                            {entry.path}
                          </code>
                        </TableCell>

                        <TableCell>
                          <Badge variant="outline">
                            {GROUP_LABELS[entry.group]}
                          </Badge>
                        </TableCell>

                        <TableCell className="max-w-md">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-medium text-foreground">
                              {activeTitle}
                            </span>
                            {entry.isCustomized ? (
                              <Badge
                                variant="default"
                                className="shrink-0 text-[11px]"
                              >
                                Custom
                              </Badge>
                            ) : (
                              <Badge
                                variant="secondary"
                                className="shrink-0 text-[11px]"
                              >
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                            {activeDescription}
                          </p>
                        </TableCell>

                        <TableCell>
                          {entry.lockNoIndex ? (
                            <Badge variant="secondary" className="gap-1">
                              <LuLock className="h-3 w-3" aria-hidden="true" />
                              Locked Noindex
                            </Badge>
                          ) : entry.noIndex ? (
                            <Badge variant="secondary" className="gap-1">
                              <LuEyeOff
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              Noindex
                            </Badge>
                          ) : (
                            <Badge variant="default">Index</Badge>
                          )}
                        </TableCell>

                        <TableCell className="text-right">
                          <SeoEditDialog
                            entry={entry}
                            canSave={canSave}
                            canReset={canReset}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <PaginationControls
            meta={paginated.meta}
            pathname="/admin/seo"
            searchParams={resolvedParams}
            itemLabel="routes"
          />
        </CardContent>
      </Card>
    </div>
  );
}
