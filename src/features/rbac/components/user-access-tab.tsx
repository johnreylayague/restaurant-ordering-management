"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LuCopy,
  LuPencil,
  LuTrash2,
  LuUserCheck,
  LuUserCog,
  LuUserPlus,
  LuUserX,
} from "react-icons/lu";
import type { RbacDashboardData } from "@/features/rbac/services/rbac-admin.service";
import type { PaginationMeta } from "@/lib/pagination";
import {
  createUserAction,
  deleteUserAction,
  updateUserAccessAction,
  updateUserStatusAction,
} from "@/features/rbac/actions/rbac.actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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

interface UserAccessTabProps {
  users: RbacDashboardData["users"];
  currentUserId: string;
  roles: RbacDashboardData["lookups"]["roles"];
  groups: RbacDashboardData["lookups"]["groups"];
  pagination: PaginationMeta;
  searchParams: Record<string, string | string[] | undefined>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function UserAccessTab({
  users,
  currentUserId,
  roles,
  groups,
  pagination,
  searchParams,
  canCreate,
  canUpdate,
  canDelete,
}: UserAccessTabProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Edit User state
  const [editingUser, setEditingUser] = useState<
    RbacDashboardData["users"][number] | null
  >(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editIsActive, setEditIsActive] = useState(true);
  const [selectedRoleIds, setSelectedRoleIds] = useState<number[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<number[]>([]);

  // Create User state
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newIsActive, setNewIsActive] = useState(true);
  const [newRoleIds, setNewRoleIds] = useState<number[]>([]);
  const [newGroupIds, setNewGroupIds] = useState<number[]>([]);

  // One-time generated password dialog
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(
    null,
  );
  const [generatedForEmail, setGeneratedForEmail] = useState<string>("");

  // Delete User confirmation state
  const [deletingUser, setDeletingUser] = useState<
    RbacDashboardData["users"][number] | null
  >(null);

  const openCreateUserDialog = () => {
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setNewPassword("");
    setNewIsActive(true);
    setNewRoleIds([]);
    setNewGroupIds([]);
    setCreateOpen(true);
  };

  const openEditUserAccessDialog = (u: RbacDashboardData["users"][number]) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPhone(u.phone ?? "");
    setEditPassword("");
    setEditIsActive(u.isActive);
    setSelectedRoleIds(u.roleIds);
    setSelectedGroupIds(u.groupIds);
  };

  const toggleId = (
    setter: React.Dispatch<React.SetStateAction<number[]>>,
    id: number,
  ) => {
    setter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCreateUser = () => {
    startTransition(async () => {
      const res = await createUserAction({
        name: newName,
        email: newEmail,
        phone: newPhone || undefined,
        password: newPassword || undefined,
        isActive: newIsActive,
        roleIds: newRoleIds,
        groupIds: newGroupIds,
      });

      if (!res.ok) {
        toast.error(res.error ?? "Failed to create user.");
        return;
      }

      toast.success(`User "${newName}" created.`);
      setCreateOpen(false);
      if (res.generatedPassword) {
        setGeneratedForEmail(newEmail);
        setGeneratedPassword(res.generatedPassword);
      }
      router.refresh();
    });
  };

  const handleSaveAccess = () => {
    if (!editingUser) return;
    startTransition(async () => {
      const res = await updateUserAccessAction({
        userId: editingUser.id,
        name: editName,
        email: editEmail,
        phone: editPhone,
        isActive: editIsActive,
        password: editPassword || undefined,
        roleIds: selectedRoleIds,
        groupIds: selectedGroupIds,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Failed to update user.");
        return;
      }
      toast.success(`Updated user ${editName || editingUser.name}.`);
      setEditingUser(null);
      router.refresh();
    });
  };

  const handleToggleStatus = (u: RbacDashboardData["users"][number]) => {
    startTransition(async () => {
      const res = await updateUserStatusAction({
        userId: u.id,
        isActive: !u.isActive,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Failed to update user status.");
        return;
      }
      toast.success(
        u.isActive
          ? `Deactivated ${u.name}.`
          : `Activated ${u.name}.`,
      );
      router.refresh();
    });
  };

  const handleDeleteUser = () => {
    if (!deletingUser) return;
    startTransition(async () => {
      const res = await deleteUserAction(deletingUser.id);
      if (!res.ok) {
        toast.error(res.error ?? "Failed to delete user.");
        return;
      }
      toast.success(`Deleted user "${deletingUser.name}".`);
      setDeletingUser(null);
      router.refresh();
    });
  };

  const copyGeneratedPassword = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      toast.success("Temporary password copied to clipboard.");
    } catch {
      toast.error("Could not copy automatically. Please copy it manually.");
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4 border-b bg-muted/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <LuUserCog className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <CardTitle className="text-base font-semibold">User Access</CardTitle>
            <p className="text-xs text-muted-foreground">
              Create accounts, manage active status, and assign groups or direct roles.
            </p>
          </div>
        </div>
        {canCreate && (
          <Button onClick={openCreateUserDialog} disabled={isPending}>
            <LuUserPlus className="mr-1.5 h-4 w-4" aria-hidden="true" />
            New User
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <TableToolbar
          searchPlaceholder="Search users by name, email, or phone..."
          searchAriaLabel="Search users"
          filters={[
            {
              key: "groupId",
              label: "Group",
              allLabel: "All Groups",
              options: groups.map((g) => ({ value: String(g.id), label: g.name })),
            },
            {
              key: "roleId",
              label: "Role",
              allLabel: "All Roles",
              options: roles.map((r) => ({ value: String(r.id), label: r.name })),
            },
            {
              key: "isActive",
              label: "Status",
              allLabel: "All Statuses",
              options: [
                { value: "true", label: "Active" },
                { value: "false", label: "Inactive" },
              ],
            },
          ]}
        />

        {users.length === 0 ? (
          <EmptyState
            icon={<LuUserCog className="h-6 w-6" aria-hidden="true" />}
            title="No users found"
            description="Try adjusting your search or filters, or create a new user."
          />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Groups</TableHead>
                  <TableHead>Direct Roles</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <TableRow key={u.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{u.name}</span>
                          {isSelf && (
                            <Badge variant="outline" className="text-xs">
                              You
                            </Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {u.email}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {u.phone || "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={u.isActive ? "default" : "secondary"}>
                          {u.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {u.groupNames.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              None
                            </span>
                          ) : (
                            u.groupNames.map((gn) => (
                              <Badge key={gn} variant="secondary">
                                {gn}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {u.roleNames.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              None
                            </span>
                          ) : (
                            u.roleNames.map((rn) => (
                              <Badge key={rn} variant="outline">
                                {rn}
                              </Badge>
                            ))
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {(canUpdate || (canDelete && !isSelf)) && (
                          <div className="inline-flex items-center gap-2">
                            {canUpdate && (
                              <>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openEditUserAccessDialog(u)}
                                  disabled={isPending}
                                >
                                  <LuPencil className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                  Edit Access
                                </Button>
                                <Button
                                  variant={u.isActive ? "destructive" : "outline"}
                                  size="sm"
                                  onClick={() => handleToggleStatus(u)}
                                  disabled={isPending || (isSelf && u.isActive)}
                                  aria-label={
                                    u.isActive
                                      ? `Deactivate ${u.name}`
                                      : `Activate ${u.name}`
                                  }
                                >
                                  {u.isActive ? (
                                    <>
                                      <LuUserX className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <LuUserCheck className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                      Activate
                                    </>
                                  )}
                                </Button>
                              </>
                            )}
                            {canDelete && !isSelf && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => setDeletingUser(u)}
                                disabled={isPending}
                                aria-label={`Delete ${u.name}`}
                              >
                                <LuTrash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                                Delete
                              </Button>
                            )}
                          </div>
                        )}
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
          searchParams={{ ...searchParams, tab: "users" }}
          itemLabel="users"
        />
      </CardContent>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuUserPlus className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>Create New User</DialogTitle>
                <DialogDescription>
                  Create a user account and assign initial groups or direct
                  roles. Leave password blank to auto-generate a one-time
                  temporary password.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Account Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-name">
                    Full Name{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="new-user-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Maria Santos"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-email">
                    Email{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="new-user-email"
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="maria@kusinacentral.ph"
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-phone">Phone (optional)</Label>
                  <Input
                    id="new-user-phone"
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="e.g. +63 917 123 4567"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-user-password">Password (optional)</Label>
                  <Input
                    id="new-user-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to auto-generate"
                  />
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-background px-3 py-2.5 text-sm">
                <Checkbox
                  checked={newIsActive}
                  onCheckedChange={(checked) => setNewIsActive(Boolean(checked))}
                />
                <span>Active account (can sign in immediately)</span>
              </label>
            </section>

            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Access Assignments
              </h3>
              <div className="space-y-2">
                <Label>Groups</Label>
                <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                  {groups.map((g) => (
                    <label
                      key={g.id}
                      className="flex cursor-pointer items-center gap-2.5 text-sm"
                    >
                      <Checkbox
                        checked={newGroupIds.includes(g.id)}
                        onCheckedChange={() => toggleId(setNewGroupIds, g.id)}
                      />
                      <span>{g.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Direct Roles</Label>
                <div className="max-h-40 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                  {roles.map((r) => (
                    <label
                      key={r.id}
                      className="flex cursor-pointer items-center gap-2.5 text-sm"
                    >
                      <Checkbox
                        checked={newRoleIds.includes(r.id)}
                        onCheckedChange={() => toggleId(setNewRoleIds, r.id)}
                      />
                      <span>{r.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({r.slug})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </section>
          </div>
          <DialogFooter className="mx-0 mb-0 border-t bg-muted/20 px-6 py-4 sm:items-center sm:justify-end">
            <Button
              variant="outline"
              onClick={() => setCreateOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateUser} disabled={isPending}>
              {isPending ? "Creating..." : "Create User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(generatedPassword)}
        onOpenChange={(open) => {
          if (!open) setGeneratedPassword(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Temporary Password Generated</DialogTitle>
            <DialogDescription>
              Share this one-time temporary password securely with{" "}
              <span className="font-medium text-foreground">
                {generatedForEmail}
              </span>
              . It will not be shown again.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-2 py-2">
            <Input
              readOnly
              value={generatedPassword ?? ""}
              className="font-mono"
              aria-label="Generated temporary password"
            />
            <Button
              type="button"
              variant="outline"
              onClick={copyGeneratedPassword}
            >
              <LuCopy className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Copy
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setGeneratedPassword(null)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editingUser)}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
      >
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b bg-muted/20 px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LuUserCog className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5 text-left">
                <DialogTitle>Edit User: {editingUser?.name}</DialogTitle>
                <DialogDescription>
                  Update account details, password, groups, and direct roles.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <section className="space-y-4 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Account Details
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-user-name">
                    Full Name{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="edit-user-name"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="e.g. Maria Santos"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-user-email">
                    Email{" "}
                    <span className="text-destructive" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="edit-user-email"
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    placeholder="maria@kusinacentral.ph"
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="edit-user-phone">Phone (optional)</Label>
                  <Input
                    id="edit-user-phone"
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="e.g. +63 917 123 4567"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="edit-user-password">
                    New Password (optional)
                  </Label>
                  <Input
                    id="edit-user-password"
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                  />
                </div>
              </div>
              <label
                className={`flex items-center gap-2.5 rounded-md border bg-background px-3 py-2.5 text-sm ${
                  editingUser?.id === currentUserId
                    ? "cursor-not-allowed text-muted-foreground"
                    : "cursor-pointer"
                }`}
              >
                <Checkbox
                  checked={editIsActive}
                  disabled={editingUser?.id === currentUserId}
                  onCheckedChange={(checked) =>
                    setEditIsActive(Boolean(checked))
                  }
                />
                <span>Active account (can sign in)</span>
              </label>
            </section>
            <section className="space-y-3 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Groups ({selectedGroupIds.length})
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                {groups.map((g) => (
                  <label
                    key={g.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <Checkbox
                      checked={selectedGroupIds.includes(g.id)}
                      onCheckedChange={() => toggleId(setSelectedGroupIds, g.id)}
                    />
                    <span>{g.name}</span>
                  </label>
                ))}
              </div>
            </section>
            <section className="space-y-3 rounded-lg border bg-card/50 p-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                Direct Roles ({selectedRoleIds.length})
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto rounded-md border bg-background p-3">
                {roles.map((r) => (
                  <label
                    key={r.id}
                    className="flex cursor-pointer items-center gap-2.5 text-sm"
                  >
                    <Checkbox
                      checked={selectedRoleIds.includes(r.id)}
                      onCheckedChange={() => toggleId(setSelectedRoleIds, r.id)}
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
              onClick={() => setEditingUser(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveAccess} disabled={isPending}>
              {isPending ? "Saving..." : "Save Access"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deletingUser)}
        onOpenChange={(open) => {
          if (!open) setDeletingUser(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete{" "}
              <span className="font-medium text-foreground">
                {deletingUser?.name}
              </span>{" "}
              ({deletingUser?.email})? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeletingUser(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteUser}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
