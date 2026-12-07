import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  pages: {
    signIn: "/login",
    newUser: "/onboarding",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = nextUrl.pathname;

      const isAuthRoute =
        pathname.startsWith("/login") ||
        pathname.startsWith("/signup") ||
        pathname.startsWith("/verify-email") ||
        pathname.startsWith("/forgot-password");

      const isAdminLoginRoute =
        pathname.startsWith("/admin/login") || pathname.startsWith("/cospace/administration");

      if (isAdminLoginRoute) {
        if (isLoggedIn && (auth.user as { role?: string })?.role === "ADMIN") {
          return Response.redirect(new URL("/admin", nextUrl));
        }
        return true;
      }

      const isAdminRoute = pathname.startsWith("/admin");
      const isOnboardingRoute = pathname.startsWith("/onboarding");

      const isProtectedRoute =
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/matches") ||
        pathname.startsWith("/saved") ||
        pathname.startsWith("/messages") ||
        pathname.startsWith("/agreement") ||
        pathname.startsWith("/notifications") ||
        pathname.startsWith("/settings") ||
        isAdminRoute;

      if (isAuthRoute) {
        if (isLoggedIn) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      if (isProtectedRoute || isOnboardingRoute) {
        if (!isLoggedIn) {
          const redirectTarget = pathname.startsWith("/admin") ? "/admin/login" : "/login";
          const redirectUrl = new URL(redirectTarget, nextUrl);
          redirectUrl.searchParams.set("callbackUrl", pathname);
          return Response.redirect(redirectUrl);
        }

        const role = (auth.user as { role?: string })?.role;
        if (isAdminRoute && role !== "ADMIN") {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }

        return true;
      }

      return true;
    },
    jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role || "USER";
        token.onboardingCompleted = (user as { onboardingCompleted?: boolean }).onboardingCompleted ?? false;
        token.verificationStatus = (user as { verificationStatus?: string }).verificationStatus ?? "UNVERIFIED";
      }
      if (trigger === "update" && session) {
        if (session.onboardingCompleted !== undefined) {
          token.onboardingCompleted = session.onboardingCompleted;
        }
        if (session.verificationStatus !== undefined) {
          token.verificationStatus = session.verificationStatus;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string;
        (session.user as { onboardingCompleted?: boolean }).onboardingCompleted = token.onboardingCompleted as boolean;
        (session.user as { verificationStatus?: string }).verificationStatus = token.verificationStatus as string;
      }
      return session;
    },
  },
  providers: [],
};
