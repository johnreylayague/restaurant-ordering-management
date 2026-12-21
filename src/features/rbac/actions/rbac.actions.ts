"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { PERMISSIONS } from "@/features/authentication/constants/permissions.constants";
import { requirePermission } from "@/features/authentication/services/access-control.service";
import {
  InvalidPageParentError,
  PageHasChildrenError,
} from "@/features/rbac/services/page-hierarchy.service";
import { RbacPolicyError } from "@/features/rbac/services/rbac-guard.service";
import {
  createGroupSchema,
  createPageSchema,
  createPermissionSchema,
  createRoleSchema,
  createUserSchema,
  deleteByIdSchema,
  updateGroupSchema,
  updatePageSchema,
  updatePermissionSchema,
  updateRoleSchema,
  updateUserAccessSchema,
  updateUserStatusSchema,
  type CreateGroupInput,
  type CreatePageInput,
  type CreatePermissionInput,
  type CreateRoleInput,
  type CreateUserInput,
  type UpdateGroupInput,
  type UpdatePageInput,
  type UpdatePermissionInput,
  type UpdateRoleInput,
  type UpdateUserAccessInput,
  type UpdateUserStatusInput,
} from "@/features/rbac/schemas/rbac.schema";
import {
  createGroup,
  createPage,
  createPermission,
  createRole,
  createUser,
  deleteGroup,
  deletePage,
  deletePermission,
  deleteRole,
  deleteUser,
  updateGroup,
  updatePage,
  updatePermission,
  updateRole,
  updateUserAccess,
  updateUserStatus,
} from "@/features/rbac/services/rbac-admin.service";

export interface RbacActionResult {
  ok: boolean;
  error?: string;
  code?: string;
  generatedPassword?: string;
}

function formatRbacActionError(err: unknown): RbacActionResult {
  if (
    err instanceof InvalidPageParentError ||
    err instanceof PageHasChildrenError
  ) {
    return { ok: false, error: err.message };
  }
  if (err instanceof RbacPolicyError) {
    return { ok: false, error: err.message, code: err.code };
  }
  if (err instanceof ZodError) {
    return {
      ok: false,
      error: err.issues[0]?.message ?? "Invalid input.",
      code: "VALIDATION_ERROR",
    };
  }
  if (err instanceof Error && err.message.startsWith("FORBIDDEN:")) {
    return { ok: false, error: err.message, code: "FORBIDDEN" };
  }
  if (err instanceof Error && err.message.startsWith("UNAUTHORIZED:")) {
    return { ok: false, error: err.message, code: "UNAUTHORIZED" };
  }
  return {
    ok: false,
    error: "Operation failed. Please check for duplicate names/codes and try again.",
  };
}

export async function createGroupAction(
  input: CreateGroupInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_CREATE);
    const parsed = createGroupSchema.parse(input);
    await createGroup(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updateGroupAction(
  input: UpdateGroupInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updateGroupSchema.parse(input);
    await updateGroup(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function deleteGroupAction(id: number): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_DELETE);
    const parsed = deleteByIdSchema.parse({ id });
    await deleteGroup(userAccess.userId, parsed.id);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function createRoleAction(
  input: CreateRoleInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_CREATE);
    const parsed = createRoleSchema.parse(input);
    await createRole(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updateRoleAction(
  input: UpdateRoleInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updateRoleSchema.parse(input);
    await updateRole(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function deleteRoleAction(id: number): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_DELETE);
    const parsed = deleteByIdSchema.parse({ id });
    await deleteRole(userAccess.userId, parsed.id);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function createPermissionAction(
  input: CreatePermissionInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_CREATE);
    const parsed = createPermissionSchema.parse(input);
    await createPermission(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updatePermissionAction(
  input: UpdatePermissionInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updatePermissionSchema.parse(input);
    await updatePermission(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function deletePermissionAction(
  id: number,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_DELETE);
    const parsed = deleteByIdSchema.parse({ id });
    await deletePermission(userAccess.userId, parsed.id);
    revalidatePath("/admin/rbac");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function createUserAction(
  input: CreateUserInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_CREATE);
    const parsed = createUserSchema.parse(input);
    const result = await createUser(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/staff");
    return { ok: true, generatedPassword: result.generatedPassword };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updateUserStatusAction(
  input: UpdateUserStatusInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updateUserStatusSchema.parse(input);
    await updateUserStatus(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/staff");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updateUserAccessAction(
  input: UpdateUserAccessInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updateUserAccessSchema.parse(input);
    await updateUserAccess(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/staff");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function createPageAction(
  input: CreatePageInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_CREATE);
    const parsed = createPageSchema.parse(input);
    await createPage(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function updatePageAction(
  input: UpdatePageInput,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_UPDATE);
    const parsed = updatePageSchema.parse(input);
    await updatePage(userAccess.userId, parsed);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function deleteUserAction(
  userId: string,
): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_DELETE);
    await deleteUser(userAccess.userId, userId);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/staff");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}

export async function deletePageAction(id: number): Promise<RbacActionResult> {
  try {
    const userAccess = await requirePermission(PERMISSIONS.RBAC_DELETE);
    const parsed = deleteByIdSchema.parse({ id });
    await deletePage(userAccess.userId, parsed.id);
    revalidatePath("/admin/rbac");
    revalidatePath("/admin/pages");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    return formatRbacActionError(err);
  }
}
