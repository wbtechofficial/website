# Authentication Architecture

WestBengal Tech uses **Better Auth** (`better-auth`) with **Drizzle ORM** (`drizzle-orm` + `postgres`) backed by **Supabase Postgres** (used strictly as a PostgreSQL database, not Supabase Auth).

Authentication is **OAuth-only** (**Google** and **GitHub**). Email/password, magic links, OTP, and custom credential flows are explicitly disabled (`emailAndPassword: { enabled: false }`).

## Key Files

| File | Responsibility |
| --- | --- |
| `src/base/config/env.ts` | Server-only Zod-validated environment configuration (fails fast at boot; throws if imported on the client). |
| `src/db/index.ts` | Drizzle Postgres client (`prepare: false` for Supabase Supavisor port 6543). |
| `src/db/schema.ts` | Better Auth tables (`user`, `session`, `account`, `verification`, `rate_limit`) with Drizzle relations and `.enableRLS()`. |
| `drizzle.config.ts` | Drizzle Kit configuration using `DIRECT_URL` (port 5432) for migrations. |
| `src/lib/auth.ts` | Better Auth server instance, OAuth providers, account linking, session/cookie settings, DB rate limiting, and `nextCookies()`. |
| `src/lib/auth-client.ts` | Client-side Better Auth React client (`signIn`, `signOut`, `useSession`). |
| `src/lib/auth-session.ts` | Server-side `getSession()`, `requireUser()`, `requireActionSession()`, and `sanitizeCallbackUrl()`. |
| `src/app/api/auth/[...all]/route.ts` | Next.js App Router catch-all handler (`toNextJsHandler(auth)`). |
| `src/proxy.ts` | Next.js 16 edge proxy performing optimistic cookie checks (`getSessionCookie`) on protected route prefixes. |
| `src/components/auth/sign-in-dialog.tsx` & `src/components/auth/sign-in-card.tsx` | Portal-rendered OAuth-only sign-in popup modal with Google and GitHub buttons, loading states, and `?error=` handling. |
| `src/components/auth/user-menu.tsx` & `src/components/auth/sign-out-button.tsx` | Session-aware user menu and sign-out controls. |

## Session & Authorization Flow

1. **OAuth Sign-In:** A user clicks **Continue with Google** or **Continue with GitHub** on `/sign-in`. `authClient.signIn.social` redirects to the provider, which returns to `/api/auth/callback/google` or `/api/auth/callback/github`.
2. **Account Linking:** If a verified email from Google matches an existing verified GitHub user (or vice versa), Better Auth links the new OAuth account to the same `user` row (`trustedProviders: ["google", "github"]`, `allowDifferentEmails: false`).
3. **Session Cookies:** Better Auth creates a row in `session` and sets an `httpOnly`, `sameSite: "lax"` cookie prefixed with `wbt` (`wbt.session_token`). In production, `Secure` is enforced.
4. **Defense in Depth:**
   - **Layer 1 (Edge Proxy):** `src/proxy.ts` checks for the `wbt` session cookie on `/dashboard`, `/account`, and `/settings` for fast redirects without hitting the DB.
   - **Layer 2 (Server Verification):** Server Components, Layouts, Server Actions, and Route Handlers call `getSession()`, `requireUser()`, or `requireActionSession()` from `src/lib/auth-session.ts`, which verifies the session against Better Auth / Postgres (`auth.api.getSession({ headers: await headers() })`) and caches the result per request via React `cache()`.
5. **Database Security (RLS):** All Better Auth tables have Row-Level Security enabled with **no public policies**, blocking access via Supabase's PostgREST/anon API. Only the server-side Drizzle connection can read or write auth tables.

## Protecting a New Route or Server Action

### Protected Server Component / Page

```tsx
import { requireUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const session = await requireUser("/settings");
  return <div>Hello, {session.user.name}</div>;
}
```

Add `"/settings"` (or your route prefix) to `PROTECTED_PREFIXES` in `src/proxy.ts` if you also want optimistic edge redirects.

### Protected Server Action

```ts
"use server";

import { requireActionSession } from "@/lib/auth-session";

export async function updateProfile() {
  const session = await requireActionSession();
  // `session.user.id` is verified server-side
}
```

### Protected Route Handler

```ts
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-session";

export async function GET() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user: session.user });
}
```

## Adding Another OAuth Provider Later

1. Add the provider's `CLIENT_ID` and `CLIENT_SECRET` to `.env.example`, `.env.local`, and `src/base/config/env.ts`.
2. Register the provider under `socialProviders` in `src/lib/auth.ts` with explicit email/profile scopes.
3. Only add the provider ID to `account.accountLinking.trustedProviders` if the provider strictly verifies email ownership.
4. Add a corresponding OAuth button in `src/components/auth/sign-in-card.tsx` and register `/api/auth/callback/<provider>` in the provider's developer console.
