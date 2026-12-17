import { z } from "zod";
import {
  formatReservedRouteError,
  getReservedRouteSegment,
} from "@/features/cms/schemas/cms-page.schema";

export function isReservedPagePath(pathPattern: string): boolean {
  return getReservedRouteSegment(pathPattern) !== null;
}

const dotCodeRegex = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const createGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters").max(100),
  description: z.string().trim().max(255).optional().nullable(),
  roleIds: z.array(z.number().int().positive()).default([]),
});

export const updateGroupSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(2, "Group name must be at least 2 characters").max(100),
  description: z.string().trim().max(255).optional().nullable(),
  roleIds: z.array(z.number().int().positive()).default([]),
});

export const deleteByIdSchema = z.object({
  id: z.number().int().positive(),
});

export const createRoleSchema = z.object({
  name: z.string().trim().min(2, "Role name must be at least 2 characters").max(64),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(255).optional().nullable(),
  permissionIds: z.array(z.number().int().positive()).default([]),
  groupIds: z.array(z.number().int().positive()).default([]),
});

export const updateRoleSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(2, "Role name must be at least 2 characters").max(64),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(64)
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(255).optional().nullable(),
  permissionIds: z.array(z.number().int().positive()).default([]),
  groupIds: z.array(z.number().int().positive()).default([]),
});

export const createPermissionSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(
      dotCodeRegex,
      "Permission code must use dot syntax (e.g. reports.export)",
    ),
  name: z.string().trim().min(2, "Permission name is required").max(150),
  description: z.string().trim().max(255).optional().nullable(),
});

export const updatePermissionSchema = z.object({
  id: z.number().int().positive(),
  code: z
    .string()
    .trim()
    .min(3)
    .max(100)
    .regex(
      dotCodeRegex,
      "Permission code must use dot syntax (e.g. reports.export)",
    ),
  name: z.string().trim().min(2, "Permission name is required").max(150),
  description: z.string().trim().max(255).optional().nullable(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(191),
  password: z
    .string()
    .trim()
    .refine(
      (v) => v.length === 0 || (v.length >= 8 && v.length <= 128),
      "Password must be between 8 and 128 characters (or leave blank to auto-generate)",
    )
    .optional(),
  isActive: z.boolean().default(true),
  roleIds: z.array(z.number().int().positive()).default([]),
  groupIds: z.array(z.number().int().positive()).default([]),
});

export const updateUserAccessSchema = z.object({
  userId: z.string().min(1),
  roleIds: z.array(z.number().int().positive()).default([]),
  groupIds: z.array(z.number().int().positive()).default([]),
});

export const updateUserStatusSchema = z.object({
  userId: z.string().min(1),
  isActive: z.boolean(),
});

const basePageSchema = z.object({
  pathPattern: z
    .string()
    .trim()
    .min(1)
    .max(191)
    .refine((v) => v.startsWith("/"), "Path pattern must start with /"),
  displayName: z.string().trim().min(2).max(120),
  description: z.string().trim().max(255).optional().nullable(),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  isPublic: z.boolean().default(false),
  showInNav: z.boolean().default(true),
  icon: z.string().trim().max(64).optional().nullable(),
  requiredPermissionId: z.number().int().positive().nullable().optional(),
  parentIds: z.array(z.number().int().positive()).default([]),
  roleIds: z.array(z.number().int().positive()).default([]),
});

function requirePermissionForPrivatePage(
  data: { isPublic: boolean; requiredPermissionId?: number | null },
  ctx: z.RefinementCtx,
) {
  if (!data.isPublic && !data.requiredPermissionId) {
    ctx.addIssue({
      code: "custom",
      path: ["requiredPermissionId"],
      message: "Required permission is mandatory for non-public pages.",
    });
  }
}

export const createPageSchema = basePageSchema
  .extend({
    pathPattern: basePageSchema.shape.pathPattern.superRefine((v, ctx) => {
      if (isReservedPagePath(v)) {
        ctx.addIssue({
          code: "custom",
          message: formatReservedRouteError(v),
        });
      }
    }),
  })
  .superRefine(requirePermissionForPrivatePage);

export const updatePageSchema = basePageSchema
  .extend({
    id: z.number().int().positive(),
  })
  .superRefine(requirePermissionForPrivatePage);

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type CreatePermissionInput = z.infer<typeof createPermissionSchema>;
export type UpdatePermissionInput = z.infer<typeof updatePermissionSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserAccessInput = z.infer<typeof updateUserAccessSchema>;
export type UpdateUserStatusInput = z.infer<typeof updateUserStatusSchema>;
export type CreatePageInput = z.infer<typeof createPageSchema>;
export type UpdatePageInput = z.infer<typeof updatePageSchema>;

export const RBAC_TABS = [
  "groups",
  "roles",
  "permissions",
  "users",
  "pages",
] as const;

export type RbacTabKey = (typeof RBAC_TABS)[number];
