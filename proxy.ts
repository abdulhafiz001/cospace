import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie =
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value ||
    request.cookies.get("next-auth.session-token")?.value ||
    request.cookies.get("__Secure-next-auth.session-token")?.value;

  const isAdminAuthRoute =
    pathname.startsWith("/admin/login") || pathname.startsWith("/cospace/administration");

  if (isAdminAuthRoute) {
    return NextResponse.next();
  }

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/matches") ||
    pathname.startsWith("/saved") ||
    pathname.startsWith("/messages") ||
    pathname.startsWith("/agreement") ||
    pathname.startsWith("/notifications") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/onboarding");

  // Only redirect if attempting to access protected routes without any session cookie
  if (isProtectedRoute && !sessionCookie) {
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/matches/:path*",
    "/saved/:path*",
    "/messages/:path*",
    "/agreement/:path*",
    "/notifications/:path*",
    "/settings/:path*",
    "/admin/:path*",
    "/onboarding/:path*",
    "/cospace/:path*",
  ],
};
