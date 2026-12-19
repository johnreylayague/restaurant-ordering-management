"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LuLayers, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { PaginationMeta } from "@/lib/pagination";
import {
  createGroupAction,
  deleteGroupAction,
  updateGroupAction,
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

interface GroupsTabProps {
  groups: RbacDashboardData["groups"];
  roles: RbacDashboardData["lookups"]["roles"];
  pagination: PaginationMeta;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function GroupsTab({
  groups,
  roles,
  pagination,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: GroupsTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<
    RbacDashboardData["groups"][number] | null
  >(null);
  const [deletingGroup, setDeletingGroup] = useState<
    RbacDashboardData["groups"][number] | null
  >(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);

  const openCreateGroupDialog = () => {
    setEditingGroup(null);
    setName("");
    setDescription("");
    setSelectedRoleIds([]);
    setDialogOpen(true);
  };

  const openEditGroupDialog = (g: RbacDashboardData["groups"][number]) => {
    setEditingGroup(g);
    setName(g.name);
    setDescription(g.description ?? "");
    setSelectedRoleIds(g.roleIds);
    setDialogOpen(true);
  };

  const toggleRole = (roleId: number) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId],
    );
  };

  const handleSaveGroup = () => {
    startTransition(async () => {
      const res = editingGroup
        ? await updateGroupAction({
            id: editingGroup.id,
            name,
            description: description || null,
            roleIds: selectedRoleIds,
          })
        : await createGroupAction({
            name,
            description: description || null,
            roleIds: selectedRoleIds,
          });

      if (!res.ok) {
        toast.error(res.error ?? "Failed to save group.");
        return;
      }
      toast.success(editingGroup ? "Group updated." : "Group created.");
      setDialogOpen(false);
      router.refresh();
    });
  };

  const confirmDeleteGroup = () => {
    if (!deletingGroup) return;
    const target = deletingGroup;
    startTransition(async () => {
      const res = await deleteGroupAction(target.id);
      if (!res.ok) {
        toast.error(res.error ?? `Failed to delete group "${target.name}".`);
        return;
      }
      toast.success(`Group "${target.name}" deleted.`);
      setDeletingGroup(null);
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuLayers className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">Groups</CardTitle>
            <p className="text-xs text-muted-foreground">
              Bundle roles into reusable groups for faster user onboarding.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button onClick={openCreateGroupDialog} disabled={isPending}>
            <LuPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New Group
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <TableToolbar
          searchPlaceholder="Search groups by name or description..."
          searchAriaLabel="Search groups"
          filters={[
          ]}
        />

        {groups.length === 0 ? (
          <EmptyState
            icon={<LuLayers className="h-6 w-6" aria-hidden="true" />}
            title="No groups found"
            description="Try adjusting your search or create a new group to bundle roles."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Assigned Roles</TableHead>
                  <TableHead className="text-right">Users</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {g.description || "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {g.roleNames.length === 0 ? (
                          <span className="text-xs text-muted-foreground">None</span>
                        ) : (
                          g.roleNames.map((rn) => (
                            <Badge key={rn} variant="secondary">
                              {rn}
                            </Badge>
                          ))
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{g.userCount}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        {canUpdate && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditGroupDialog(g)}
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
                            onClick={() => setDeletingGroup(g)}
                            disabled={isPending}
                            aria-label={`Delete group ${g.name}`}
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
          searchParams={{ ...searchParams, tab: "groups" }}
          itemLabel="groups"
        />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuLayers className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>
                  {editingGroup ? "Edit Group" : "Create Group"}
                </DialogTitle>
                <DialogDescription>
                  Bundle multiple roles into a group for easier user assignment.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Group Details
              </h3>
              <div className="space-y-1.5">
                <Label htmlFor="group-name">
                  Group Name{" "}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id="group-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Store Supervisors"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="group-desc">Description</Label>
                <Textarea
                  id="group-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional description"
                  rows={3}
                />
              </div>
            </section>

            <section className="space-y-3 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Assigned Roles ({selectedRoleIds.length})
              </h3>
              <div className="max-h-56 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                {roles.map((r) => (
                  <label
                    key={r.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <Checkbox
                      checked={selectedRoleIds.includes(r.id)}
                      onCheckedChange={() => toggleRole(r.id)}
                    />
                    <span>{r.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({r.slug})
                    </span>
                  </label>
                ))}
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
            <Button onClick={handleSaveGroup} disabled={isPending}>
              {isPending ? "Saving..." : "Save Group"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingGroup)}
        onOpenChange={(open) => {
          if (!open) setDeletingGroup(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Group</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete group &ldquo;{deletingGroup?.name}
              &rdquo;? Users in this group will lose any roles inherited solely
              through it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingGroup(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteGroup}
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
