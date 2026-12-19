import type { Metadata } from "next";
import { getRouteMetadata } from "@/features/seo/services/seo.service";
import Link from "next/link";
import {
  LuCornerDownRight,
  LuExternalLink,
  LuFileText,
  LuPencil,
  LuPlus,
} from "react-icons/lu";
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
import {
  hasPermission,
  PERMISSIONS,
} from "@/features/authentication/constants/permissions.constants";
import { requirePermissionOrRedirect } from "@/features/authentication/services/access-control.service";
import { CmsPageDeleteButton } from "@/features/cms/components/cms-page-delete-button";
import { listCmsPages } from "@/features/cms/services/cms-page.service";
import { parsePaginationParams, type PaginationMeta } from "@/lib/pagination";

export const dynamic = "force-dynamic";

interface AdminCmsPagesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getSingleParam(
  value: string | string[] | undefined,
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata(): Promise<Metadata> {
  return getRouteMetadata("/admin/pages");
}

export default async function AdminCmsPagesPage({
  searchParams,
}: AdminCmsPagesPageProps) {
  const userAccess = await requirePermissionOrRedirect(
    PERMISSIONS.CMS_VIEW,
    "/admin/pages",
  );

  const canManage = hasPermission(userAccess.permissions, PERMISSIONS.CMS_MANAGE);
  const canDelete = hasPermission(userAccess.permissions, PERMISSIONS.CMS_DELETE);

  const resolvedParams = await searchParams;
  const search = getSingleParam(resolvedParams.q)?.trim() ?? "";
  const rawStatus = getSingleParam(resolvedParams.status);
  const isActiveFilter =
    rawStatus === "PUBLISHED"
      ? true
      : rawStatus === "DRAFT"
        ? false
        : undefined;

  const pagination = parsePaginationParams(resolvedParams);
  const result = await listCmsPages({
    search: search || undefined,
    isActive: isActiveFilter,
    page: pagination.page,
    pageSize: pagination.take,
  });

  const paginationMeta: PaginationMeta = {
    page: result.page,
    pageSize: result.pageSize,
    total: result.totalCount,
    totalPages: result.totalPages,
    hasPreviousPage: result.page > 1,
    hasNextPage: result.page < result.totalPages,
    isAll: pagination.isAll,
  };

  const hasActiveFilters = Boolean(search || isActiveFilter !== undefined);

  return (
    <div className="space-y-6">
      <PageHeader
        title="CMS Pages"
        description="Create and manage custom plain-text customer pages and SEO meta tags."
        actions={
          canManage ? (
            <Link href="/admin/pages/new" className={buttonVariants()}>
              <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              New Page
            </Link>
          ) : null
        }
      />

      <Card>
        <CardHeader className="border-b bg-muted/20 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <LuFileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <CardTitle>Custom Pages</CardTitle>
              <CardDescription>
                Published pages are accessible to customers at{" "}
                <code>/&lt;slug&gt;</code>.
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-6">
          <TableToolbar
            searchPlaceholder="Search by title, heading, or slug..."
            searchAriaLabel="Search CMS pages"
            filters={[
              {
                key: "status",
                label: "Status",
                allLabel: "All statuses",
                options: [
                  { value: "PUBLISHED", label: "Published" },
                  { value: "DRAFT", label: "Draft" },
                ],
              },
            ]}
          />

          {result.items.length === 0 ? (
            <EmptyState
              icon={<LuFileText className="h-6 w-6" aria-hidden="true" />}
              title={
                hasActiveFilters
                  ? "No matching CMS pages"
                  : "No CMS pages created yet"
              }
              description={
                hasActiveFilters
                  ? "Try adjusting your search query or status filter."
                  : "Create your first custom customer page such as About Us, FAQ, or Catering."
              }
              action={
                hasActiveFilters ? (
                  <Link
                    href="/admin/pages"
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Reset Filters
                  </Link>
                ) : canManage ? (
                  <Link href="/admin/pages/new" className={buttonVariants()}>
                    <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
                    Create First Page
                  </Link>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Public URL</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Updated</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">
                          {item.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.heading}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                          /{item.slug}
                        </code>
                      </TableCell>
                      <TableCell>
                        {item.parentNames.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {item.parentNames.map((pn) => (
                              <Badge key={pn} variant="secondary" className="text-xs">
                                <LuCornerDownRight className="mr-1 h-3 w-3" aria-hidden="true" />
                                {pn}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Top level
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.isActive ? (
                          <Badge variant="default">Published</Badge>
                        ) : (
                          <Badge variant="secondary">Draft</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Intl.DateTimeFormat("en-PH", {
                          timeZone: "Asia/Manila",
                          dateStyle: "medium",
                        }).format(item.updatedAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {item.isActive ? (
                            <Link
                              href={`/${item.slug}`}
                              target="_blank"
                              className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                              })}
                              aria-label={`View ${item.title}`}
                            >
                              <LuExternalLink
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              View
                            </Link>
                          ) : null}
                          {canManage ? (
                            <Link
                              href={`/admin/pages/${item.id}`}
                              className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                              })}
                              aria-label={`Edit ${item.title}`}
                            >
                              <LuPencil
                                className="mr-1.5 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Edit
                            </Link>
                          ) : null}
                          {canDelete ? (
                            <CmsPageDeleteButton
                              pageId={item.id}
                              pageTitle={item.title}
                              pageSlug={item.slug}
                            />
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <PaginationControls
            meta={paginationMeta}
            pathname="/admin/pages"
            searchParams={resolvedParams}
            itemLabel="pages"
          />
        </CardContent>
      </Card>
    </div>
  );
}
