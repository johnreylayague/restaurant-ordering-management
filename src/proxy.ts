import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

function resolveSignInPath(pathname: string): string | null {
  if (pathname === "/admin/sign-in" || pathname === "/staff/sign-in") {
    return null;
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return "/admin/sign-in";
  }

  if (pathname === "/staff" || pathname.startsWith("/staff/")) {
    return "/staff/sign-in";
  }

  if (pathname === "/customer" || pathname.startsWith("/customer/")) {
    return "/sign-in";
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
