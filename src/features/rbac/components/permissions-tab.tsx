"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LuKeyRound, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { PaginationMeta } from "@/lib/pagination";
import {
  createPermissionAction,
  deletePermissionAction,
  updatePermissionAction,
} from "@/features/rbac/actions/rbac.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

interface PermissionsTabProps {
  permissions: RbacDashboardData["permissions"];
  modules: string[];
  pagination: PaginationMeta;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function PermissionsTab({
  permissions,
  modules,
  pagination,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: PermissionsTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState<
    RbacDashboardData["permissions"][number] | null
  >(null);
  const [deletingPerm, setDeletingPerm] = useState<
    RbacDashboardData["permissions"][number] | null
  >(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const openCreatePermissionDialog = () => {
    setEditingPerm(null);
    setCode("");
    setName("");
    setDescription("");
    setDialogOpen(true);
  };

  const openEditPermissionDialog = (p: RbacDashboardData["permissions"][number]) => {
    setEditingPerm(p);
    setCode(p.code);
    setName(p.name);
    setDescription(p.description ?? "");
    setDialogOpen(true);
  };

  const handleSavePermission = () => {
    startTransition(async () => {
      const res = editingPerm
        ? await updatePermissionAction({
            id: editingPerm.id,
            code,
            name,
            description: description || null,
          })
        : await createPermissionAction({
            code,
            name,
            description: description || null,
          });

      if (!res.ok) {
        toast.error(res.error ?? "Failed to save permission.");
        return;
      }
      toast.success(
        editingPerm ? "Permission updated." : "Permission created.",
      );
      setDialogOpen(false);
      router.refresh();
    });
  };

  const confirmDeletePermission = () => {
    if (!deletingPerm) return;
    const target = deletingPerm;
    startTransition(async () => {
      const res = await deletePermissionAction(target.id);
      if (!res.ok) {
        toast.error(
          res.error ?? `Failed to delete permission "${target.code}".`,
        );
        setDeletingPerm(null);
        return;
      }
      toast.success(`Permission "${target.code}" deleted.`);
      setDeletingPerm(null);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuKeyRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">Permissions</CardTitle>
            <p className="text-xs text-muted-foreground">
              Fine-grained dot-syntax capabilities assigned to roles and pages.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button onClick={openCreatePermissionDialog} disabled={isPending}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Permission
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <TableToolbar
          searchPlaceholder="Search permissions by code, name, or description..."
          searchAriaLabel="Search permissions"
          filters={[
            {
              key: "module",
              label: "Module",
              allLabel: "All Modules",
              options: modules.map((m) => ({ value: m, label: m })),
            },
          ]}
        />

        {permissions.length === 0 ? (
          <EmptyState
            icon={<LuKeyRound className="h-6 w-6" aria-hidden="true" />}
            title="No permissions found"
            description="Try adjusting your search or module filter, or add a custom permission."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Assigned Roles</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {permissions.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      {p.code}
                    </TableCell>
                    <TableCell>{p.name}</TableCell>
                    <TableCell className="max-w-xs text-xs text-muted-foreground">
                      {p.description || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {p.roleNames.length === 0 ? (
                          <span className="text-xs text-muted-foreground">
                            None
                          </span>
                        ) : (
                          p.roleNames.map((rn) => (
                            <Badge
                              key={rn}
                              variant="secondary"
                              className="text-xs"
                            >
                              {rn}
                            </Badge>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        {canUpdate && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditPermissionDialog(p)}
                            disabled={isPending}
                          >
                            <LuPencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            Edit
                          </Button>
                        )}
                        {canDelete && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeletingPerm(p)}
                            disabled={isPending}
                            aria-label={`Delete permission ${p.code}`}
                          >
                            <LuTrash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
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
          searchParams={{ ...searchParams, tab: "permissions" }}
          itemLabel="permissions"
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuKeyRound className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>
                  {editingPerm ? "Edit Permission" : "Create Permission"}
                </DialogTitle>
                <DialogDescription>
                  Use dot syntax (e.g.{" "}
                  <span className="font-mono">reports.export</span>).
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Permission Details
              </h3>
              <div className="space-y-1.5">
                <Label htmlFor="perm-code">
                  Permission Code (dot syntax){" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="perm-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. reports.export"
                  disabled={editingPerm?.isCodebaseLocked ?? false}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="perm-name">
                  Display Name{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="perm-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Export Reports"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="perm-desc">Description</Label>
                <Textarea
                  id="perm-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  rows={3}
                />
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
            <Button onClick={handleSavePermission} disabled={isPending}>
              {isPending ? "Saving..." : "Save Permission"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingPerm)}
        onOpenChange={(open) => {
          if (!open) setDeletingPerm(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Permission</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete permission{" "}
              <span className="font-mono font-medium">{deletingPerm?.code}</span>?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingPerm(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeletePermission}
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
