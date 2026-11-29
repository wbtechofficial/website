import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type Session } from "@/lib/auth";

/**
 * Sanitizes a callback/redirect URL so it only targets a same-origin relative path.
 * Blocks protocol-relative URLs (`//evil.com`), backslash tricks (`/\evil.com`),
 * and external origins (`https://evil.com`).
 */
export function sanitizeCallbackUrl(
  rawUrl: string | null | undefined,
  fallback = "/",
): string {
  if (!rawUrl || typeof rawUrl !== "string") {
    return fallback;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (parsed.origin !== "http://localhost") {
      return fallback;
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Server-side session lookup wrapped in React `cache()` so multiple Server Components
 * in the same render pass share one verification call.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session ?? null;
});

/**
 * Authorizes a Server Component or layout request.
 * Redirects unauthenticated users to `/?auth=sign-in` with a sanitized `callbackURL`.
 */
export async function requireUser(callbackPath?: string): Promise<Session> {
  const session = await getSession();
  if (!session?.user) {
    const safeCallback = callbackPath
      ? sanitizeCallbackUrl(callbackPath, "/")
      : undefined;
    const target =
      safeCallback && safeCallback !== "/"
        ? `/?auth=sign-in&callbackURL=${encodeURIComponent(safeCallback)}`
        : "/?auth=sign-in";
    redirect(target);
  }
  return session;
}

/**
 * Authorizes a Server Action or Route Handler.
 * Throws an Error when unauthenticated rather than issuing a navigation redirect.
 */
export async function requireActionSession(): Promise<Session> {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
