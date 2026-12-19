"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LuKeyRound,
  LuLock,
  LuPencil,
  LuPlus,
  LuShield,
  LuTrash2,
} from "react-icons/lu";
import { PERMISSION_SCOPE_GROUPS } from "@/features/authentication/constants/permissions.constants";
import { normalizeSlug } from "@/features/cms/schemas/cms-page.schema";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { PaginationMeta } from "@/lib/pagination";
import {
  createRoleAction,
  deleteRoleAction,
  updateRoleAction,
} from "@/features/rbac/actions/rbac.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/shared/empty-state";
import { TableToolbar } from "@/components/shared/table-toolbar";
import { PaginationControls } from "@/components/shared/pagination-controls";

interface RolesTabProps {
  roles: RbacDashboardData["roles"];
  permissions: RbacDashboardData["lookups"]["permissions"];
  groups: RbacDashboardData["lookups"]["groups"];
  pagination: PaginationMeta;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function RolesTab({
  roles,
  permissions,
  groups,
  pagination,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: RolesTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<
    RbacDashboardData["roles"][number] | null
  >(null);
  const [permsRole, setPermsRole] = useState<
    RbacDashboardData["roles"][number] | null
  >(null);
  const [permsModalSelectedIds, setPermsModalSelectedIds] = useState<number[]>(
    [],
  );
  const [deletingRole, setDeletingRole] = useState<
    RbacDashboardData["roles"][number] | null
  >(null);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedPermIds, setSelectedPermIds] = useState<number[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);

  const portalSections = useMemo(() => {
    const byScope = new Map<
      string,
      RbacDashboardData["lookups"]["permissions"]
    >();

    for (const perm of permissions) {
      const scope = perm.code.split(".")[0]?.toLowerCase() || "other";
      const list = byScope.get(scope) ?? [];
      list.push(perm);
      byScope.set(scope, list);
    }

    const knownScopes = new Set<string>(
      PERMISSION_SCOPE_GROUPS.map((g) => g.id),
    );

    const sections = PERMISSION_SCOPE_GROUPS.map((group) => {
      const items = (byScope.get(group.id) ?? []).sort((a, b) =>
        a.code.localeCompare(b.code),
      );
      return {
        id: group.id as string,
        label: group.label,
        description: group.description,
        items,
      };
    }).filter((section) => section.items.length > 0);

    const otherItems = Array.from(byScope.entries())
      .filter(([scope]) => !knownScopes.has(scope))
      .flatMap(([, items]) => items)
      .sort((a, b) => a.code.localeCompare(b.code));

    if (otherItems.length > 0) {
      sections.push({
        id: "other",
        label: "Other",
        description: "Custom permissions outside the standard scopes",
        items: otherItems,
      });
    }

    return sections;
  }, [permissions]);

  const renderPermissionSections = (
    selectedIds: number[],
    onToggle: (permId: number) => void,
    isAdminRole: boolean,
    maxHeightClass: string,
  ) => (
    <div className={`${maxHeightClass} space-y-4 overflow-y-auto pr-1`}>
      {portalSections.map((section) => {
        const selectedInSection = section.items.filter(
          (p) => selectedIds.includes(p.id) || (isAdminRole && p.isCoreSystem),
        ).length;

        return (
          <section
            key={section.id}
            className="rounded-xl border bg-card p-3.5 shadow-xs"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2">
              <div>
                <h4 className="text-sm font-bold tracking-tight text-foreground">
                  {section.label}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {section.description}
                </p>
              </div>
              <Badge
                variant={selectedInSection > 0 ? "default" : "outline"}
                className="text-xs"
              >
                {selectedInSection}/{section.items.length} selected
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {section.items.map((p) => {
                const isLocked = isAdminRole && p.isCoreSystem;
                const checked = selectedIds.includes(p.id) || isLocked;
                return (
                  <div
                    key={p.id}
                    className="flex items-start justify-between gap-2 rounded-lg border bg-muted/20 p-2.5"
                  >
                    <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                      <Checkbox
                        checked={checked}
                        disabled={isLocked}
                        onCheckedChange={() => onToggle(p.id)}
                        className="mt-0.5"
                      />
                      <span className="leading-snug">
                        <span className="block font-mono text-xs font-semibold text-foreground">
                          {p.code}
                        </span>
                        {p.description && (
                          <span className="block text-xs text-muted-foreground">
                            {p.description}
                          </span>
                        )}
                      </span>
                    </label>
                    {isLocked && (
                      <Badge
                        variant="secondary"
                        className="shrink-0 gap-1 text-[10px]"
                      >
                        <LuLock className="h-2.5 w-2.5" aria-hidden="true" />
                        Protected
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );

  const openPermsModal = (r: RbacDashboardData["roles"][number]) => {
    setPermsRole(r);
    setPermsModalSelectedIds(r.permissionIds);
  };

  const togglePermsModalPerm = (permId: number) => {
    setPermsModalSelectedIds((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId],
    );
  };

  const handleSavePermsModal = () => {
    if (!permsRole) return;
    const target = permsRole;
    startTransition(async () => {
      const res = await updateRoleAction({
        id: target.id,
        name: target.name,
        slug: target.slug,
        description: target.description,
        permissionIds: permsModalSelectedIds,
        groupIds: target.groupIds,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Failed to update role permissions.");
        return;
      }
      toast.success(`Permissions updated for "${target.name}".`);
      setPermsRole(null);
      router.refresh();
    });
  };

  const openCreateRoleDialog = () => {
    setEditingRole(null);
    setName("");
    setSlug("");
    setSlugTouched(false);
    setDescription("");
    setSelectedPermIds([]);
    setSelectedGroupIds([]);
    setDialogOpen(true);
  };

  const openEditRoleDialog = (r: RbacDashboardData["roles"][number]) => {
    setEditingRole(r);
    setName(r.name);
    setSlug(r.slug);
    setSlugTouched(true);
    setDescription(r.description ?? "");
    setSelectedPermIds(r.permissionIds);
    setSelectedGroupIds(r.groupIds);
    setDialogOpen(true);
  };

  const togglePerm = (permId: number) => {
    setSelectedPermIds((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId],
    );
  };

  const toggleGroup = (groupId: number) => {
    setSelectedGroupIds((prev) =>
      prev.includes(groupId)
        ? prev.filter((id) => id !== groupId)
        : [...prev, groupId],
    );
  };

  const handleSaveRole = () => {
    startTransition(async () => {
      const res = editingRole
        ? await updateRoleAction({
            id: editingRole.id,
            name,
            slug,
            description: description || null,
            permissionIds: selectedPermIds,
            groupIds: selectedGroupIds,
          })
        : await createRoleAction({
            name,
            slug,
            description: description || null,
            permissionIds: selectedPermIds,
            groupIds: selectedGroupIds,
          });

      if (!res.ok) {
        toast.error(res.error ?? "Failed to save role.");
        return;
      }
      toast.success(editingRole ? "Role updated." : "Role created.");
      setDialogOpen(false);
      router.refresh();
    });
  };

  const confirmDeleteRole = () => {
    if (!deletingRole) return;
    const target = deletingRole;
    startTransition(async () => {
      const res = await deleteRoleAction(target.id);
      if (!res.ok) {
        toast.error(res.error ?? `Failed to delete role "${target.name}".`);
        setDeletingRole(null);
        return;
      }
      toast.success(`Role "${target.name}" deleted.`);
      setDeletingRole(null);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuShield className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">Roles</CardTitle>
            <p className="text-xs text-muted-foreground">
              Define permission sets and link roles to groups.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button onClick={openCreateRoleDialog} disabled={isPending}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Role
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <TableToolbar
          searchPlaceholder="Search roles by name, slug, or description..."
          searchAriaLabel="Search roles"
          filters={[
            {
              key: "type",
              label: "Type",
              allLabel: "All Types",
              options: [
                { value: "system", label: "System" },
                { value: "custom", label: "Custom" },
              ],
            },
          ]}
        />

        {roles.length === 0 ? (
          <EmptyState
            icon={<LuShield className="h-6 w-6" aria-hidden="true" />}
            title="No roles found"
            description="Try adjusting your search or filter, or create a custom role."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right">Permissions</TableHead>
                  <TableHead className="text-right">Accessible Pages</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="font-mono text-xs">{r.slug}</TableCell>
                    <TableCell>
                      {r.isSystem ? (
                        <Badge variant="secondary" className="gap-1">
                          <LuLock className="h-3 w-3" aria-hidden="true" />
                          System
                        </Badge>
                      ) : (
                        <Badge variant="outline">Custom</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="secondary">
                        {r.permissionIds.length}{" "}
                        {r.permissionIds.length === 1
                          ? "permission"
                          : "permissions"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline">
                        {r.accessiblePageCount}{" "}
                        {r.accessiblePageCount === 1 ? "page" : "pages"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{r.userCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        {canUpdate && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openPermsModal(r)}
                              disabled={isPending}
                              aria-label={`Assign permissions for ${r.name}`}
                            >
                              <LuKeyRound
                                className="mr-1 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Perms
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditRoleDialog(r)}
                              disabled={isPending}
                            >
                              <LuPencil
                                className="mr-1 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Edit
                            </Button>
                          </>
                        )}
                        {canDelete && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeletingRole(r)}
                            disabled={isPending}
                            aria-label={`Delete role ${r.name}`}
                          >
                            <LuTrash2
                              className="mr-1 h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <PaginationControls
          meta={pagination}
          pathname="/admin/rbac"
          searchParams={{ ...searchParams, tab: "roles" }}
          itemLabel="roles"
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuShield className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>
                  {editingRole
                    ? `Edit Role: ${editingRole.name}`
                    : "Create Role"}
                </DialogTitle>
                <DialogDescription>
                  Configure role metadata, assigned groups, and permissions.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Role Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="role-name">
                    Role Name{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="role-name"
                    value={name}
                    onChange={(e) => {
                      const nextName = e.target.value;
                      setName(nextName);
                      if (!slugTouched && !editingRole?.isSystem) {
                        setSlug(normalizeSlug(nextName));
                      }
                    }}
                    placeholder="e.g. Shift Supervisor"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="role-slug">
                    Slug{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="role-slug"
                    value={slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setSlug(e.target.value);
                    }}
                    onBlur={() => setSlug((prev) => normalizeSlug(prev))}
                    placeholder="e.g. shift-supervisor"
                    disabled={editingRole?.isSystem ?? false}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="role-desc">Description</Label>
                <Textarea
                  id="role-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  rows={3}
                />
              </div>
            </section>

            <section className="space-y-3 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Assigned Groups ({selectedGroupIds.length})
              </h3>
              <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                {groups.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No groups available yet.
                  </p>
                ) : (
                  groups.map((g) => (
                    <label
                      key={g.id}
                      className="flex cursor-pointer items-center gap-2.5 text-sm"
                    >
                      <Checkbox
                        checked={selectedGroupIds.includes(g.id)}
                        onCheckedChange={() => toggleGroup(g.id)}
                      />
                      <span>{g.name}</span>
                    </label>
                  ))
                )}
              </div>
            </section>

            <section className="space-y-3 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Permissions ({selectedPermIds.length} selected)
              </h3>
              {renderPermissionSections(
                selectedPermIds,
                togglePerm,
                editingRole?.slug === "admin",
                "max-h-80",
              )}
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
            <Button onClick={handleSaveRole} disabled={isPending}>
              {isPending ? "Saving..." : "Save Role"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(permsRole)}
        onOpenChange={(open) => {
          if (!open) setPermsRole(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuKeyRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>
                  Assign Permissions: {permsRole?.name}
                </DialogTitle>
                <DialogDescription>
                  Toggle granular module permissions for this role (
                  {permsModalSelectedIds.length} selected).
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {renderPermissionSections(
              permsModalSelectedIds,
              togglePermsModalPerm,
              permsRole?.slug === "admin",
              "",
            )}
          </div>
          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setPermsRole(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleSavePermsModal} disabled={isPending}>
              {isPending ? "Saving..." : "Save Permissions"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingRole)}
        onOpenChange={(open) => {
          if (!open) setDeletingRole(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Role</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete role &ldquo;{deletingRole?.name}
              &rdquo;?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingRole(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteRole}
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
