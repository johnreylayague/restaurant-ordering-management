import { z } from "zod";

function isSafeUrlOrRelativePath(value: string): boolean {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const optionalTrimmedString = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer.`)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null));

const optionalSafeUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(500, `${label} must be 500 characters or fewer.`)
    .optional()
    .refine(
      (val) => !val || val.length === 0 || isSafeUrlOrRelativePath(val),
      `${label} must be a valid http(s) URL or a relative path starting with /.`,
    )
    .transform((val) => (val && val.length > 0 ? val : null));

export const seoPathSchema = z
  .string()
  .trim()
  .min(1, "Route path is required.")
  .max(255, "Route path must be 255 characters or fewer.")
  .refine(
    (val) => val.startsWith("/") && !val.startsWith("//"),
    "Route path must start with /.",
  );

export const pageSeoInputSchema = z.object({
  path: seoPathSchema,
  metaTitle: optionalTrimmedString(160, "Meta title"),
  metaDescription: optionalTrimmedString(320, "Meta description"),
  ogTitle: optionalTrimmedString(160, "Open Graph title"),
  ogDescription: optionalTrimmedString(320, "Open Graph description"),
  ogImageUrl: optionalSafeUrl("Open Graph image URL"),
  canonicalUrl: optionalSafeUrl("Canonical URL"),
  noIndex: z.boolean().default(false),
});

export type PageSeoFormValues = z.input<typeof pageSeoInputSchema>;
export type PageSeoParsedInput = z.output<typeof pageSeoInputSchema>;
