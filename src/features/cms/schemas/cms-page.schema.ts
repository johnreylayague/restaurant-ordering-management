import { z } from "zod";

export const RESERVED_CMS_SLUGS = new Set([
  "403",
  "admin",
  "api",
  "auth",
  "menu",
  "orders",
  "profile",
  "sign-in",
  "sign-up",
  "staff",
]);

export function getReservedRouteSegment(pathOrSlug: string): string | null {
  const firstSegment =
    pathOrSlug.trim().toLowerCase().replace(/^\/+/, "").split("/")[0] ?? "";
  return RESERVED_CMS_SLUGS.has(firstSegment) ? firstSegment : null;
}

export function formatReservedRouteError(pathOrSlug: string): string {
  const segment = getReservedRouteSegment(pathOrSlug);
  const prefix = segment ? `"/${segment}"` : "this";
  return `The ${prefix} prefix is reserved for built-in system routes. Choose a different starting path (e.g., /about or /promos).`;
}

const SLUG_REGEX =
  /^[a-z0-9]+(?:[-_][a-z0-9]+)*(?:\/[a-z0-9]+(?:[-_][a-z0-9]+)*)*$/;

export function normalizeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/_-\s]/g, "")
    .replace(/\s+/g, "-")
    .replace(/\/+/g, "/")
    .replace(/-+/g, "-")
    .replace(/^[/-]+|[/-]+$/g, "");
}

export const cmsPageInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be at most 120 characters."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug must be at least 2 characters.")
    .max(254, "Slug must be at most 254 characters.")
    .regex(
      SLUG_REGEX,
      "Slug may only contain lowercase letters, numbers, hyphens, underscores, and '/' path segments.",
    )
    .superRefine((value, ctx) => {
      if (getReservedRouteSegment(value)) {
        ctx.addIssue({
          code: "custom",
          message: formatReservedRouteError(value),
        });
      }
    }),
  heading: z
    .string()
    .trim()
    .min(2, "Heading must be at least 2 characters.")
    .max(160, "Heading must be at most 160 characters."),
  subtitle: z
    .string()
    .trim()
    .max(255, "Subtitle must be at most 255 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  body: z
    .string()
    .trim()
    .min(1, "Body content is required.")
    .max(20000, "Body content must be at most 20,000 characters."),
  metaTitle: z
    .string()
    .trim()
    .max(160, "Meta title must be at most 160 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  metaDescription: z
    .string()
    .trim()
    .max(320, "Meta description must be at most 320 characters.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null)),
  isActive: z.boolean().default(false),
  parentIds: z.array(z.number().int().positive()).optional().default([]),
  sortOrder: z.coerce
    .number()
    .int("Sort order must be a whole number.")
    .min(0, "Sort order cannot be negative.")
    .max(9999, "Sort order must be at most 9999.")
    .default(0),
});

export type CmsPageFormValues = z.input<typeof cmsPageInputSchema>;
export type CmsPageValidatedInput = z.output<typeof cmsPageInputSchema>;

export const cmsPageIdSchema = z.coerce
  .number()
  .int("Page ID must be a whole number.")
  .positive("Page ID is required.");
