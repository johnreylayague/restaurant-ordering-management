import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import { ROUTES } from "@/lib/constants/routes";

function resolveSignInPath(pathname: string): string | null {
  if (
    pathname === ROUTES.AUTH.ADMIN_SIGN_IN ||
    pathname === ROUTES.AUTH.STAFF_SIGN_IN
  ) {
    return null;
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return ROUTES.AUTH.ADMIN_SIGN_IN;
  }

  if (pathname === "/staff" || pathname.startsWith("/staff/")) {
    return ROUTES.AUTH.STAFF_SIGN_IN;
  }

  if (pathname === "/customer" || pathname.startsWith("/customer/")) {
    return ROUTES.AUTH.SIGN_IN;
  }

  return null;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signInPath = resolveSignInPath(pathname);

  if (!signInPath) {
    return NextResponse.next();
  }

  const currentPath = `${pathname}${search}`;
  const sessionCookie = getSessionCookie(request, {
    cookiePrefix: "kusina",
  });

  if (!sessionCookie) {
    const redirectUrl = new URL(signInPath, request.url);
    redirectUrl.searchParams.set("next", currentPath);
    return NextResponse.redirect(redirectUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-current-path", currentPath);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*", "/customer/:path*"],
};
