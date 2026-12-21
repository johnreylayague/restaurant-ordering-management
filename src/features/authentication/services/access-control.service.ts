import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROUTES } from "@/lib/constants/routes";
import {
  PERMISSIONS,
  hasPermission,
  type PermissionCode,
} from "@/features/authentication/constants/permissions.constants";
import {
  getUserAccessiblePages,
  getUserEffectiveAccess,
} from "@/features/rbac/services/access-evaluation.service";

export interface AuthenticatedUserAccess {
  userId: string;
  email: string;
  name: string;
  roles: string[];
  permissions: Set<string>;
}

export const getCurrentUserAccess = cache(async (): Promise<AuthenticatedUserAccess | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isActive: true },
  });

  if (!dbUser || !dbUser.isActive) {
    return null;
  }

  const access = await getUserEffectiveAccess(session.user.id);

  return {
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name,
    roles: access.roles,
    permissions: access.permissions,
  };
});

interface ActivePageRecord {
  isPublic: boolean;
  requiredPermissionCode: PermissionCode | null;
}

async function getActivePageOrNotFound(
  pathPattern: string,
): Promise<ActivePageRecord> {
  const normalized = pathPattern.endsWith("/") && pathPattern.length > 1
    ? pathPattern.slice(0, -1)
    : pathPattern;
  const page = await prisma.page.findFirst({
    where: { pathPattern: normalized },
    select: {
      isActive: true,
      isPublic: true,
      requiredPermission: { select: { code: true } },
    },
  });

  if (!page || !page.isActive) {
    notFound();
  }

  return {
    isPublic: page.isPublic,
    requiredPermissionCode:
      (page.requiredPermission?.code as PermissionCode | undefined) ?? null,
  };
}

export async function requireActivePage(pathPattern: string): Promise<void> {
  const page = await getActivePageOrNotFound(pathPattern);
  if (page.isPublic) {
    return;
  }

  const userAccess = await requireAuthenticatedUserAccess(
    ROUTES.AUTH.SIGN_IN,
    pathPattern,
  );
  if (
    page.requiredPermissionCode &&
    !userAccess.permissions.has(page.requiredPermissionCode)
  ) {
    redirect("/forbidden");
  }
}

export async function requireAuthenticatedUserAccess(
  redirectTo: string = ROUTES.AUTH.SIGN_IN,
  currentPath?: string,
): Promise<AuthenticatedUserAccess> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    const resolvedCurrentPath =
      currentPath ?? (await headers()).get("x-current-path") ?? undefined;
    if (
      resolvedCurrentPath &&
      resolvedCurrentPath.startsWith("/") &&
      !resolvedCurrentPath.startsWith("//")
    ) {
      const separator = redirectTo.includes("?") ? "&" : "?";
      redirect(
        `${redirectTo}${separator}next=${encodeURIComponent(resolvedCurrentPath)}`,
      );
    }
    redirect(redirectTo);
  }
  return userAccess;
}

export async function resolveFirstAccessiblePortalPath(
  userId: string,
  portalPrefix: string,
): Promise<string> {
  const pages = await getUserAccessiblePages(userId);
  const firstPage = pages.find(
    (page) =>
      page.showInNav &&
      (page.pathPattern === portalPrefix ||
        page.pathPattern.startsWith(`${portalPrefix}/`)) &&
      !page.pathPattern.includes("["),
  );
  return firstPage?.pathPattern ?? "/no-pages";
}

export interface AccessiblePortalOption {
  id: "admin" | "staff" | "customer";
  label: string;
  description: string;
  href: string;
}

export async function getAccessiblePortalOptions(
  userAccess: AuthenticatedUserAccess,
): Promise<AccessiblePortalOption[]> {
  const portals: AccessiblePortalOption[] = [];

  if (hasPermission(userAccess.permissions, PERMISSIONS.ADMIN_ACCESS)) {
    const href = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      "/admin",
    );
    portals.push({
      id: "admin",
      label: "Admin Portal",
      description: "Manage staff, RBAC, pages, and restaurant settings.",
      href,
    });
  }

  if (hasPermission(userAccess.permissions, PERMISSIONS.STAFF_ACCESS)) {
    const href = await resolveFirstAccessiblePortalPath(
      userAccess.userId,
      "/staff",
    );
    portals.push({
      id: "staff",
      label: "Staff Portal",
      description: "Run daily operations across POS, KDS, orders, and delivery.",
      href,
    });
  }

  if (hasPermission(userAccess.permissions, PERMISSIONS.CUSTOMER_ACCESS)) {
    portals.push({
      id: "customer",
      label: "Customer Portal",
      description: "Browse the menu, place orders, and track deliveries.",
      href: "/",
    });
  }

  return portals;
}

export async function redirectIfAuthenticated(): Promise<void> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    return;
  }

  const portals = await getAccessiblePortalOptions(userAccess);
  if (portals.length > 1) {
    redirect("/choose-portal");
  }

  if (portals.length === 1) {
    redirect(portals[0].href);
  }

  redirect("/");
}

function resolveLoginRedirect(currentPath: string): string {
  if (currentPath === "/admin" || currentPath.startsWith("/admin/")) {
    return ROUTES.AUTH.ADMIN_SIGN_IN;
  }
  if (currentPath === "/staff" || currentPath.startsWith("/staff/")) {
    return ROUTES.AUTH.STAFF_SIGN_IN;
  }
  return ROUTES.AUTH.SIGN_IN;
}

export async function requirePermissionOrRedirect(
  permission: PermissionCode,
  currentPath: string,
  activePagePath?: string,
): Promise<AuthenticatedUserAccess> {
  const userAccess = await requireAuthenticatedUserAccess(
    resolveLoginRedirect(currentPath),
    currentPath,
  );
  const page = await getActivePageOrNotFound(activePagePath ?? currentPath);
  if (!hasPermission(userAccess.permissions, permission)) {
    redirect("/forbidden");
  }
  if (
    !page.isPublic &&
    page.requiredPermissionCode &&
    !hasPermission(userAccess.permissions, page.requiredPermissionCode)
  ) {
    redirect("/forbidden");
  }
  return userAccess;
}

export const ACTIVE_PORTAL_COOKIE_NAME = "kusina_portal";

export type PortalId = "admin" | "staff" | "customer";

export async function setActivePortalCookie(portal: PortalId): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_PORTAL_COOKIE_NAME, portal, {
    httpOnly: true,
    sameSite: "lax",
    secure: (process.env.BETTER_AUTH_URL ?? "").startsWith("https://"),
    path: "/",
  });
}

export async function clearActivePortalCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ACTIVE_PORTAL_COOKIE_NAME);
}

export interface ActivePortalDestination {
  portalId: PortalId;
  label: string;
  href: string;
  signInHref: string;
}

export async function resolveActivePortalDestination(): Promise<ActivePortalDestination> {
  const cookieStore = await cookies();
  const cookiePortal = cookieStore.get(ACTIVE_PORTAL_COOKIE_NAME)?.value;
  const userAccess = await getCurrentUserAccess();

  if (!userAccess) {
    if (cookiePortal === "admin") {
      return {
        portalId: "admin",
        label: "Back to Admin Sign In",
        href: ROUTES.AUTH.ADMIN_SIGN_IN,
        signInHref: ROUTES.AUTH.ADMIN_SIGN_IN,
      };
    }
    if (cookiePortal === "staff") {
      return {
        portalId: "staff",
        label: "Back to Staff Sign In",
        href: ROUTES.AUTH.STAFF_SIGN_IN,
        signInHref: ROUTES.AUTH.STAFF_SIGN_IN,
      };
    }
    return {
      portalId: "customer",
      label: "Back to Home",
      href: "/",
      signInHref: ROUTES.AUTH.SIGN_IN,
    };
  }

  const portals = await getAccessiblePortalOptions(userAccess);

  const matchedPortal =
    portals.find((p) => p.id === cookiePortal) ?? portals[0];

  if (!matchedPortal || matchedPortal.id === "customer") {
    return {
      portalId: "customer",
      label: "Back to Home",
      href: "/",
      signInHref: ROUTES.AUTH.SIGN_IN,
    };
  }

  if (matchedPortal.id === "admin") {
    return {
      portalId: "admin",
      label: "Back to Admin Portal",
      href: matchedPortal.href,
      signInHref: ROUTES.AUTH.ADMIN_SIGN_IN,
    };
  }

  return {
    portalId: "staff",
    label: "Back to Staff Portal",
    href: matchedPortal.href,
    signInHref: ROUTES.AUTH.STAFF_SIGN_IN,
  };
}

export async function requirePermission(
  permission: PermissionCode,
): Promise<AuthenticatedUserAccess> {
  const userAccess = await getCurrentUserAccess();
  if (!userAccess) {
    throw new Error("UNAUTHORIZED: Authentication required.");
  }
  if (!hasPermission(userAccess.permissions, permission)) {
    throw new Error(`FORBIDDEN: Missing permission ${permission}.`);
  }
  return userAccess;
}
