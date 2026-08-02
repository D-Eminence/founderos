import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

/**
 * FounderOS Route Protection (NextAuth v4 + JWT)
 *
 * Rules:
 * 1. /dashboard/* requires authenticated session
 * 2. If authenticated but hasCompletedOnboarding === false → force /onboarding
 * 3. /onboarding requires authenticated session
 * 4. Public: /, /login, /api/auth/*
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const canonicalUrl = process.env.APP_URL;
  if (process.env.NODE_ENV === "production" && canonicalUrl && pathname !== "/api/health") {
    const canonical = new URL(canonicalUrl);
    if (req.nextUrl.host !== canonical.host || req.nextUrl.protocol !== canonical.protocol) {
      const destination = req.nextUrl.clone();
      destination.protocol = canonical.protocol;
      destination.host = canonical.host;
      return NextResponse.redirect(destination, 308);
    }
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  });

  const isLoggedIn = !!token;
  const hasCompletedOnboarding = token?.hasCompletedOnboarding === true;

  const isAuthRoute =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/verify-email") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/api/auth");
  const isOnboarding = pathname.startsWith("/onboarding");
  const isDashboard = pathname.startsWith("/dashboard");

  // Already logged in → don't show login page
  if (isAuthRoute && isLoggedIn) {
    if (!hasCompletedOnboarding) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Protect dashboard
  if (isDashboard) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    if (!hasCompletedOnboarding) {
      return NextResponse.redirect(new URL("/onboarding", req.url));
    }
  }

  // Protect onboarding
  if (isOnboarding) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", "/onboarding");
      return NextResponse.redirect(loginUrl);
    }
    if (hasCompletedOnboarding) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
