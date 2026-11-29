import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const PROTECTED_PREFIXES = ["/dashboard", "/account", "/settings"];

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Optimistic cookie check for fast edge redirects only.
 * Real authorization is always enforced server-side via `getSession()` / `requireUser()`.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (isProtectedPath(pathname)) {
    const sessionCookie = getSessionCookie(request, {
      cookiePrefix: "wbt",
    });

    if (!sessionCookie) {
      const signInUrl = new URL("/", request.url);
      signInUrl.searchParams.set("auth", "sign-in");
      const callbackPath = `${pathname}${search}`;
      if (callbackPath && callbackPath !== "/") {
        signInUrl.searchParams.set("callbackURL", callbackPath);
      }
      return NextResponse.redirect(signInUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
