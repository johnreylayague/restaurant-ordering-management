import type { LoginPortal } from "@/features/authentication/actions/auth-portal.actions";
import { AUTH_ROUTE_PATHS } from "@/lib/constants/routes";

const AUTH_PATHS = new Set<string>(AUTH_ROUTE_PATHS);

export function resolveSafeNextPath(
  rawNext: string | null,
  portal: LoginPortal,
): string | null {
  if (
    !rawNext ||
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\")
  ) {
    return null;
  }

  const pathname = rawNext.split(/[?#]/, 1)[0] ?? "";
  if (!pathname || AUTH_PATHS.has(pathname)) {
    return null;
  }

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isStaffPath = pathname === "/staff" || pathname.startsWith("/staff/");

  if (portal === "admin") {
    return isAdminPath ? rawNext : null;
  }

  if (portal === "staff") {
    return isStaffPath ? rawNext : null;
  }

  if (isAdminPath || isStaffPath) {
    return null;
  }

  return rawNext;
}
