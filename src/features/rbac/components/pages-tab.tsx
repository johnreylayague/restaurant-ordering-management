"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { IconType } from "react-icons";
import {
  LuBoxes,
  LuChartBar,
  LuChefHat,
  LuClipboardList,
  LuFileCode2,
  LuGlobe,
  LuKeyRound,
  LuLayers,
  LuLayoutDashboard,
  LuLock,
  LuMonitor,
  LuPencil,
  LuPlus,
  LuSettings,
  LuShieldCheck,
  LuShoppingBag,
  LuTrash2,
  LuTruck,
  LuUserCheck,
  LuUsers,
  LuUtensils,
} from "react-icons/lu";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { PaginationMeta } from "@/lib/pagination";
import {
  createPageAction,
  deletePageAction,
  updatePageAction,
} from "@/features/rbac/actions/rbac.actions";
import { SYSTEM_PROTECTED_PATHS } from "@/features/rbac/constants/rbac.constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageParentSelect } from "@/features/rbac/components/page-parent-select";
import { TableToolbar } from "@/components/shared/table-toolbar";
import { PaginationControls } from "@/components/shared/pagination-controls";

interface PagesTabProps {
  pages: RbacDashboardData["pages"];
  allPages: RbacDashboardData["lookups"]["pages"];
  roles: RbacDashboardData["lookups"]["roles"];
  permissions: RbacDashboardData["lookups"]["permissions"];
  pagination: PaginationMeta;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

const NO_PERMISSION_VALUE = "__NONE__";
const NO_ICON_VALUE = "__AUTO__";

const PAGE_ICON_OPTIONS: { value: string; label: string; icon: IconType }[] = [
  { value: "LuLayoutDashboard", label: "Dashboard", icon: LuLayoutDashboard },
  { value: "LuShoppingBag", label: "Orders", icon: LuShoppingBag },
  { value: "LuMonitor", label: "POS / Monitor", icon: LuMonitor },
  { value: "LuChefHat", label: "Kitchen", icon: LuChefHat },
  { value: "LuUtensils", label: "Menu / Utensils", icon: LuUtensils },
  { value: "LuBoxes", label: "Inventory", icon: LuBoxes },
  { value: "LuClipboardList", label: "Tables / List", icon: LuClipboardList },
  { value: "LuTruck", label: "Delivery", icon: LuTruck },
  { value: "LuUsers", label: "Customers / Users", icon: LuUsers },
  { value: "LuUserCheck", label: "Staff Directory", icon: LuUserCheck },
  { value: "LuShieldCheck", label: "Access Control", icon: LuShieldCheck },
  { value: "LuLayers", label: "Groups / Layers", icon: LuLayers },
  { value: "LuKeyRound", label: "Permissions / Key", icon: LuKeyRound },
  { value: "LuChartBar", label: "Reports / Chart", icon: LuChartBar },
  { value: "LuSettings", label: "Settings", icon: LuSettings },
  { value: "LuFileCode2", label: "Page / File", icon: LuFileCode2 },
];

const PATH_FALLBACK_ICONS: Record<string, IconType> = {
  "/admin/staff": LuUserCheck,
  "/admin/rbac": LuShieldCheck,
  "/staff": LuLayoutDashboard,
  "/staff/orders": LuShoppingBag,
  "/staff/pos": LuMonitor,
  "/staff/kds": LuChefHat,
  "/staff/menu": LuUtensils,
  "/staff/inventory": LuBoxes,
  "/staff/tables": LuClipboardList,
  "/staff/delivery": LuTruck,
  "/staff/customers": LuUsers,
  "/staff/reports": LuChartBar,
  "/staff/settings": LuSettings,
};

function resolvePageIcon(iconName: string | null, pathPattern: string): IconType {
  if (iconName) {
    const match = PAGE_ICON_OPTIONS.find((opt) => opt.value === iconName);
    if (match) return match.icon;
  }
  return PATH_FALLBACK_ICONS[pathPattern] ?? LuFileCode2;
}

export function PagesTab({
  pages,
  allPages,
  roles,
  permissions,
  pagination,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: PagesTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<
    RbacDashboardData["pages"][number] | null
  >(null);
  const [deletingPage, setDeletingPage] = useState<
    RbacDashboardData["pages"][number] | null
  >(null);
  const [pathPattern, setPathPattern] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [isPublic, setIsPublic] = useState(false);
  const [showInNav, setShowInNav] = useState(true);
  const [icon, setIcon] = useState<string>(NO_ICON_VALUE);
  const [requiredPermissionId, setRequiredPermissionId] =
    useState<string>(NO_PERMISSION_VALUE);
  const [parentIds, setParentIds] = useState<number[]>([]);

  const handleRequiredPermissionChange = (val: string | null) => {
    const nextValue = val ?? NO_PERMISSION_VALUE;
    setRequiredPermissionId(nextValue);
    if (nextValue !== NO_PERMISSION_VALUE) {
      setIsPublic(false);
    }
  };

  const handleIsPublicChange = (checked: boolean | "indeterminate") => {
    const nextPublic = Boolean(checked);
    setIsPublic(nextPublic);
    if (nextPublic) {
      setRequiredPermissionId(NO_PERMISSION_VALUE);
    }
  };

  const openCreatePageDialog = () => {
    setEditingPage(null);
    setPathPattern("");
    setDisplayName("");
    setDescription("");
    setSortOrder(0);
    setIsActive(true);
    setIsPublic(false);
    setShowInNav(true);
    setIcon(NO_ICON_VALUE);
    setRequiredPermissionId(NO_PERMISSION_VALUE);
    setParentIds([]);
    setDialogOpen(true);
  };

  const openEditPageDialog = (p: RbacDashboardData["pages"][number]) => {
    setEditingPage(p);
    setPathPattern(p.pathPattern);
    setDisplayName(p.displayName);
    setDescription(p.description ?? "");
    setSortOrder(p.sortOrder);
    setIsActive(p.isActive);
    setIsPublic(p.isPublic);
    setShowInNav(p.showInNav);
    setIcon(p.icon ?? NO_ICON_VALUE);
    setRequiredPermissionId(
      p.requiredPermissionId ? String(p.requiredPermissionId) : NO_PERMISSION_VALUE,
    );
    setParentIds(p.parentIds);
    setDialogOpen(true);
  };

  const isEditingProtectedSystemPage = editingPage
    ? SYSTEM_PROTECTED_PATHS.has(editingPage.pathPattern)
    : false;
  const isDynamicRoute = pathPattern.includes("[");

  const handleShowInNavChange = (checked: boolean | "indeterminate") => {
    setShowInNav(Boolean(checked));
  };

  const handleSavePage = () => {
    startTransition(async () => {
      const payload = {
        pathPattern,
        displayName,
        description: description || null,
        sortOrder: Number(sortOrder) || 0,
        isActive,
        isPublic,
        showInNav: isDynamicRoute ? false : showInNav,
        icon: icon && icon !== NO_ICON_VALUE ? icon : null,
        requiredPermissionId: isPublic
          ? null
          : requiredPermissionId && requiredPermissionId !== NO_PERMISSION_VALUE
            ? Number(requiredPermissionId)
            : null,
        parentIds,
      };

      const res = editingPage
        ? await updatePageAction({ ...payload, id: editingPage.id })
        : await createPageAction(payload);

      if (!res.ok) {
        toast.error(res.error ?? "Failed to save page.");
        return;
      }
      toast.success(editingPage ? "Page updated." : "Page created.");
      setDialogOpen(false);
      router.refresh();
    });
  };

  const confirmDeletePage = () => {
    if (!deletingPage) return;
    const target = deletingPage;
    startTransition(async () => {
      const res = await deletePageAction(target.id);
      if (!res.ok) {
        toast.error(
          res.error ?? `Failed to delete page "${target.displayName}".`,
        );
        setDeletingPage(null);
        return;
      }
      toast.success(`Page "${target.displayName}" deleted.`);
      setDeletingPage(null);
      router.refresh();
    });
  };

  const selectedPermission =
    requiredPermissionId === NO_PERMISSION_VALUE
      ? null
      : (permissions.find((p) => String(p.id) === requiredPermissionId) ?? null);

  const selectedPermissionRoleNames = selectedPermission?.roleNames ?? [];

  const selectedPermLabel =
    requiredPermissionId === NO_PERMISSION_VALUE
      ? "None (Public / Authenticated)"
      : selectedPermission
        ? `${selectedPermission.code} — ${selectedPermission.name}`
        : "None";

  const selectedIconOption = PAGE_ICON_OPTIONS.find((o) => o.value === icon);
  const selectedIconLabel = selectedIconOption
    ? `${selectedIconOption.label} (${selectedIconOption.value})`
    : "Auto (by path)";

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuFileCode2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">Pages &amp; Navigation</CardTitle>
            <p className="text-xs text-muted-foreground">
              Register route patterns, parent hierarchy, and required permissions.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button onClick={openCreatePageDialog} disabled={isPending}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Page
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <TableToolbar
          searchPlaceholder="Search pages by name, path, or description..."
          searchAriaLabel="Search pages"
          filters={[
            {
              key: "isActive",
              label: "Status",
              allLabel: "All Statuses",
              options: [
                { value: "true", label: "Active" },
                { value: "false", label: "Inactive" },
              ],
            },
            {
              key: "isPublic",
              label: "Access",
              allLabel: "All Access",
              options: [
                { value: "true", label: "Public" },
                { value: "false", label: "Protected" },
              ],
            },
            {
              key: "showInNav",
              label: "Navigation",
              allLabel: "All Navigation",
              options: [
                { value: "true", label: "Shown in Nav" },
                { value: "false", label: "Hidden from Nav" },
              ],
            },
            {
              key: "roleId",
              label: "Assigned Role",
              allLabel: "All Roles",
              options: roles.map((r) => ({
                value: String(r.id),
                label: r.name,
              })),
            },
            {
              key: "sort",
              label: "Sort",
              allLabel: "Newest first",
              options: [
                { value: "sort_order", label: "Sort order" },
              ],
            },
          ]}
        />

        {pages.length === 0 ? (
          <EmptyState
            icon={<LuFileCode2 className="h-6 w-6" aria-hidden="true" />}
            title="No pages found"
            description="Try adjusting your search or status filter, or register a new page."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Display Name</TableHead>
                  <TableHead>Path Pattern</TableHead>
                  <TableHead>Hierarchy</TableHead>
                  <TableHead>Required Permission</TableHead>
                  <TableHead>Assigned Roles</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead>Navigation</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Order</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pages.map((p) => {
                  const PageIcon = resolvePageIcon(p.icon, p.pathPattern);
                  const isSystemProtected = SYSTEM_PROTECTED_PATHS.has(
                    p.pathPattern,
                  );
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                            <PageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                          <span>{p.displayName}</span>
                          {isSystemProtected && (
                            <Badge variant="secondary" className="text-xs">
                              System
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    <TableCell className="font-mono text-xs">
                      {p.pathPattern}
                    </TableCell>
                    <TableCell>
                      <TooltipProvider>
                        <div className="flex flex-wrap gap-1">
                          {p.parentNames.map((pn) => (
                            <Tooltip key={pn}>
                              <TooltipTrigger
                                render={
                                  <Badge
                                    variant="secondary"
                                    className="cursor-help text-xs"
                                  />
                                }
                              >
                                ↳ {pn}
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                Under: <strong>{pn}</strong>
                              </TooltipContent>
                            </Tooltip>
                          ))}
                          {p.childCount > 0 && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Badge
                                    variant="outline"
                                    className="cursor-help text-xs"
                                  />
                                }
                              >
                                Dropdown ({p.childCount})
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                <p className="font-medium">
                                  Inside this dropdown:
                                </p>
                                {p.childNames.length > 0 && (
                                  <ul className="mt-1 list-disc pl-4">
                                    {p.childNames.map((cn) => (
                                      <li key={cn}>{cn}</li>
                                    ))}
                                  </ul>
                                )}
                              </TooltipContent>
                            </Tooltip>
                          )}
                          {p.parentNames.length === 0 && p.childCount === 0 && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <span className="cursor-help text-xs text-muted-foreground" />
                                }
                              >
                                Top level
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs">
                                Shown in the top bar
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </TooltipProvider>
                    </TableCell>
                    <TableCell>
                      {p.requiredPermissionCode ? (
                        <Badge variant="outline" className="font-mono text-xs">
                          {p.requiredPermissionCode}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          None
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {p.roleNames.length === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            {p.isPublic ? "All" : "None"}
                          </span>
                        ) : (
                          p.roleNames.map((rn) => (
                            <Badge key={rn} variant="secondary" className="text-xs">
                              {rn}
                            </Badge>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={p.isPublic ? "default" : "outline"}
                        className="gap-1"
                      >
                        {p.isPublic ? (
                          <LuGlobe className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <LuLock className="h-3 w-3" aria-hidden="true" />
                        )}
                        {p.isPublic ? "Public" : "Protected"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.showInNav ? "default" : "outline"}>
                        {p.showInNav ? "Shown" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.isActive ? "default" : "secondary"}>
                        {p.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{p.sortOrder}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        {canUpdate && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditPageDialog(p)}
                            disabled={isPending}
                          >
                            <LuPencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                        )}
                        {canDelete &&
                          (isSystemProtected ? (
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <span className="inline-flex cursor-not-allowed" />
                                  }
                                >
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    disabled
                                    aria-label={`Delete page ${p.displayName}`}
                                    title="System pages cannot be deleted."
                                  >
                                    <LuTrash2
                                      className="mr-1 h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    Delete
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  System pages cannot be deleted.
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          ) : (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => setDeletingPage(p)}
                              disabled={isPending}
                              aria-label={`Delete page ${p.displayName}`}
                            >
                              <LuTrash2
                                className="mr-1 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Delete
                            </Button>
                          ))}
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <PaginationControls
          meta={pagination}
          pathname="/admin/rbac"
          searchParams={{ ...searchParams, tab: "pages" }}
          itemLabel="pages"
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuFileCode2 className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>
                  {editingPage ? "Edit Page" : "Register Page"}
                </DialogTitle>
                <DialogDescription>
                  Register a route pattern and its required RBAC permission.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Route Details
              </h3>
              <div className="space-y-1.5">
                <Label htmlFor="page-name">
                  Display Name{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="page-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Reports"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="page-path">
                  Path Pattern{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="page-path"
                  value={pathPattern}
                  onChange={(e) => setPathPattern(e.target.value)}
                  placeholder="/about or /promos"
                  required
                  disabled={isEditingProtectedSystemPage}
                />
                <p className="text-xs text-muted-foreground">
                  {isEditingProtectedSystemPage
                    ? "Protected system pages cannot be renamed or deactivated."
                    : "Built-in prefixes like /admin, /api, /menu, /orders, and /staff are reserved."}
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="page-desc">Description</Label>
                <Textarea
                  id="page-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  rows={3}
                />
              </div>
            </section>

            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Access &amp; Permissions
              </h3>
              <div className="space-y-1.5">
                <Label htmlFor="page-perm">Required Permission</Label>
                <Select
                  value={requiredPermissionId}
                  onValueChange={handleRequiredPermissionChange}
                >
                  <SelectTrigger id="page-perm" className="w-full">
                    <SelectValue>{selectedPermLabel}</SelectValue>
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    <SelectItem value={NO_PERMISSION_VALUE}>
                      None (Public / Authenticated)
                    </SelectItem>
                    {permissions.map((perm) => (
                      <SelectItem key={perm.id} value={String(perm.id)}>
                        {perm.code} — {perm.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Choosing a permission automatically makes this page private.
                  Marking it public clears the permission.
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label>
                    Roles with Access ({selectedPermissionRoleNames.length})
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    Managed in the Roles tab
                  </span>
                </div>
                {requiredPermissionId === NO_PERMISSION_VALUE ? (
                  <p className="rounded-md border border-dashed bg-background p-3 text-xs text-muted-foreground">
                    {isPublic
                      ? "Public page — anyone can access this route."
                      : "Select a Required Permission above to see which roles can access this page."}
                  </p>
                ) : selectedPermissionRoleNames.length === 0 ? (
                  <p className="rounded-md border border-dashed bg-background p-3 text-xs text-muted-foreground">
                    No roles currently have this permission. Assign it in the
                    Roles tab.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5 rounded-md border bg-background p-3">
                    {selectedPermissionRoleNames.map((roleName) => (
                      <Badge key={roleName} variant="secondary">
                        {roleName}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Navigation &amp; Visibility
              </h3>
              <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                <div className="space-y-1.5">
                  <Label htmlFor="page-icon">Sidebar Icon</Label>
                  <Select
                    value={icon}
                    onValueChange={(val) => setIcon(val ?? NO_ICON_VALUE)}
                  >
                    <SelectTrigger id="page-icon" className="w-full">
                      <SelectValue>{selectedIconLabel}</SelectValue>
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      <SelectItem value={NO_ICON_VALUE}>Auto (by path)</SelectItem>
                      {PAGE_ICON_OPTIONS.map((opt) => {
                        const OptIcon = opt.icon;
                        return (
                          <SelectItem key={opt.value} value={opt.value}>
                            <span className="inline-flex items-center gap-2">
                              <OptIcon className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{opt.label}</span>
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="page-order">Sort Order</Label>
                  <Input
                    id="page-order"
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                  />
                </div>
              </div>

              <PageParentSelect
                id="rbac-page-parent"
                pages={allPages}
                excludePageId={editingPage?.id}
                value={parentIds}
                onChange={setParentIds}
                disabled={isPending}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <label
                  className={`flex items-center gap-2.5 rounded-md border bg-background px-3 py-2.5 text-sm ${
                    isEditingProtectedSystemPage
                      ? "cursor-not-allowed text-muted-foreground"
                      : "cursor-pointer"
                  }`}
                  title={
                    isEditingProtectedSystemPage
                      ? "Protected system pages cannot be renamed or deactivated."
                      : undefined
                  }
                >
                  <Checkbox
                    checked={isActive}
                    onCheckedChange={(checked) => setIsActive(Boolean(checked))}
                    disabled={isEditingProtectedSystemPage}
                  />
                  <span>Active</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-background px-3 py-2.5 text-sm">
                  <Checkbox
                    checked={isPublic}
                    onCheckedChange={handleIsPublicChange}
                  />
                  <span>Public</span>
                </label>
                <label
                  className={`flex items-center gap-2.5 rounded-md border bg-background px-3 py-2.5 text-sm ${
                    isDynamicRoute
                      ? "cursor-not-allowed text-muted-foreground"
                      : "cursor-pointer"
                  }`}
                >
                  <Checkbox
                    checked={isDynamicRoute ? false : showInNav}
                    onCheckedChange={handleShowInNavChange}
                    disabled={isDynamicRoute}
                  />
                  <span>
                    Show in navigation
                    {isDynamicRoute ? " (Always hidden for dynamic routes)" : ""}
                  </span>
                </label>
              </div>
            </section>
          </div>
          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleSavePage} disabled={isPending}>
              {isPending ? "Saving..." : "Save Page"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingPage)}
        onOpenChange={(open) => {
          if (!open) setDeletingPage(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Page</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete page &ldquo;
              {deletingPage?.displayName}&rdquo;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingPage(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeletePage}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Confirm Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
