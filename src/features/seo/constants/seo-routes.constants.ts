export type SeoRouteGroup =
  | "public"
  | "cms"
  | "customer"
  | "auth"
  | "staff"
  | "admin";

export const SEO_CACHE_TAG = "seo-metadata";

export const SITE_NAME = "Kusina Central";

export const DEFAULT_SITE_DESCRIPTION =
  "Centralized online ordering, POS, kitchen display, and restaurant operations platform.";

const AUTH_PATHS = new Set([
  "/sign-in",
  "/sign-up",
  "/admin/sign-in",
  "/staff/sign-in",
]);

const LOCKED_NO_INDEX_PREFIXES = [
  "/admin",
  "/staff",
  "/customer",
  "/sign-in",
  "/sign-up",
  "/forbidden",
  "/choose-portal",
  "/no-pages",
] as const;

export function isNoIndexLockedPath(path: string): boolean {
  return LOCKED_NO_INDEX_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

export function deriveRouteGroup(
  path: string,
  hasCmsPage: boolean,
): SeoRouteGroup {
  if (hasCmsPage) {
    return "cms";
  }
  if (AUTH_PATHS.has(path)) {
    return "auth";
  }
  if (path === "/admin" || path.startsWith("/admin/")) {
    return "admin";
  }
  if (path === "/staff" || path.startsWith("/staff/")) {
    return "staff";
  }
  if (path === "/customer" || path.startsWith("/customer/")) {
    return "customer";
  }
  return "public";
}
