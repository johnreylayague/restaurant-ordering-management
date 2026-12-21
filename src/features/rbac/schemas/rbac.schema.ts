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
  name: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters")
    .max(100, "Group name must be at most 100 characters"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
  roleIds: z
    .array(z.number().int().positive("Invalid role selection"))
    .default([]),
});

export const updateGroupSchema = z.object({
  id: z.number().int().positive("Invalid group ID"),
  name: z
    .string()
    .trim()
    .min(2, "Group name must be at least 2 characters")
    .max(100, "Group name must be at most 100 characters"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
  roleIds: z
    .array(z.number().int().positive("Invalid role selection"))
    .default([]),
});

export const deleteByIdSchema = z.object({
  id: z.number().int().positive("Invalid record ID"),
});

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Role name must be at least 2 characters")
    .max(64, "Role name must be at most 64 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Role slug must be at least 2 characters")
    .max(64, "Role slug must be at most 64 characters")
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
  permissionIds: z
    .array(z.number().int().positive("Invalid permission selection"))
    .default([]),
  groupIds: z
    .array(z.number().int().positive("Invalid group selection"))
    .default([]),
});

export const updateRoleSchema = z.object({
  id: z.number().int().positive("Invalid role ID"),
  name: z
    .string()
    .trim()
    .min(2, "Role name must be at least 2 characters")
    .max(64, "Role name must be at most 64 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Role slug must be at least 2 characters")
    .max(64, "Role slug must be at most 64 characters")
    .regex(slugRegex, "Slug must be lowercase letters, numbers, and hyphens"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
  permissionIds: z
    .array(z.number().int().positive("Invalid permission selection"))
    .default([]),
  groupIds: z
    .array(z.number().int().positive("Invalid group selection"))
    .default([]),
});

export const createPermissionSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Permission code must be at least 3 characters")
    .max(100, "Permission code must be at most 100 characters")
    .regex(
      dotCodeRegex,
      "Permission code must use dot syntax (e.g. reports.export)",
    ),
  name: z
    .string()
    .trim()
    .min(2, "Permission name must be at least 2 characters")
    .max(150, "Permission name must be at most 150 characters"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
});

export const updatePermissionSchema = z.object({
  id: z.number().int().positive("Invalid permission ID"),
  code: z
    .string()
    .trim()
    .min(3, "Permission code must be at least 3 characters")
    .max(100, "Permission code must be at most 100 characters")
    .regex(
      dotCodeRegex,
      "Permission code must use dot syntax (e.g. reports.export)",
    ),
  name: z
    .string()
    .trim()
    .min(2, "Permission name must be at least 2 characters")
    .max(150, "Permission name must be at most 150 characters"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
});

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(20, "Phone number must be 20 characters or less")
  .refine(
    (v) => v === "" || (v.length >= 7 && /^[0-9+\-\s()]+$/.test(v)),
    "Enter a valid phone number (7 to 20 digits, spaces, +, -, or parentheses)",
  )
  .optional();

export const createUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be at most 120 characters"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(191, "Email address must be at most 191 characters"),
  phone: optionalPhoneSchema,
  password: z
    .string()
    .trim()
    .refine(
      (v) => v.length === 0 || (v.length >= 8 && v.length <= 128),
      "Password must be between 8 and 128 characters (or leave blank to auto-generate)",
    )
    .optional(),
  isActive: z.boolean().default(true),
  roleIds: z
    .array(z.number().int().positive("Invalid role selection"))
    .default([]),
  groupIds: z
    .array(z.number().int().positive("Invalid group selection"))
    .default([]),
});

export const updateUserAccessSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(120, "Full name must be at most 120 characters")
    .optional(),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(191, "Email address must be at most 191 characters")
    .optional(),
  phone: optionalPhoneSchema,
  password: z
    .string()
    .trim()
    .refine(
      (v) => v.length === 0 || (v.length >= 8 && v.length <= 128),
      "New password must be between 8 and 128 characters",
    )
    .optional(),
  isActive: z.boolean().optional(),
  roleIds: z
    .array(z.number().int().positive("Invalid role selection"))
    .default([]),
  groupIds: z
    .array(z.number().int().positive("Invalid group selection"))
    .default([]),
});

export const updateUserStatusSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  isActive: z.boolean(),
});

const basePageSchema = z.object({
  pathPattern: z
    .string()
    .trim()
    .min(1, "Path pattern is required")
    .max(191, "Path pattern must be at most 191 characters")
    .refine((v) => v.startsWith("/"), "Path pattern must start with /"),
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(120, "Display name must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .max(255, "Description must be at most 255 characters")
    .optional()
    .nullable(),
  sortOrder: z
    .number()
    .int("Sort order must be a whole number")
    .min(0, "Sort order must be 0 or greater")
    .max(9999, "Sort order must be at most 9999")
    .default(0),
  isActive: z.boolean().default(true),
  isPublic: z.boolean().default(false),
  showInNav: z.boolean().default(true),
  icon: z
    .string()
    .trim()
    .max(64, "Icon name must be at most 64 characters")
    .optional()
    .nullable(),
  requiredPermissionId: z
    .number()
    .int()
    .positive("Invalid permission selection")
    .nullable()
    .optional(),
  parentIds: z
    .array(z.number().int().positive("Invalid parent page selection"))
    .default([]),
});

function validatePagePermissionConstraint(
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
  if (data.isPublic && data.requiredPermissionId) {
    ctx.addIssue({
      code: "custom",
      path: ["requiredPermissionId"],
      message:
        "Public pages cannot have a required permission. Uncheck Public to restrict access.",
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
  .superRefine(validatePagePermissionConstraint);

export const updatePageSchema = basePageSchema
  .extend({
    id: z.number().int().positive(),
  })
  .superRefine(validatePagePermissionConstraint);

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
