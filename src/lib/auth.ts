import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { env } from "@/base/config/env";
import { db } from "@/db";
import * as schema from "@/db/schema";

const trustedOrigins = Array.from(
  new Set(
    [
      env.NEXT_PUBLIC_APP_URL,
      env.BETTER_AUTH_URL,
      "http://localhost:3000",
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    ].filter((origin): origin is string => Boolean(origin)),
  ),
);

export const auth = betterAuth({
  appName: "WestBengal Tech",
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins,

  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // OAuth-only authentication: explicitly disable email/password so it cannot be enabled accidentally.
  emailAndPassword: {
    enabled: false,
  },

  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      scope: ["openid", "email", "profile"],
    },
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      scope: ["read:user", "user:email"],
    },
  },

  account: {
    accountLinking: {
      enabled: true,
      // Security trade-off: implicit linking merges OAuth logins that share the same
      // verified email into one user record instead of creating duplicate accounts.
      // This relies on the provider accurately verifying email ownership; restricting
      // trustedProviders to Google and GitHub with allowDifferentEmails: false
      // prevents unverified-email account takeover.
      trustedProviders: ["google", "github"],
      allowDifferentEmails: false,
      allowUnlinkingAll: false,
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh session expiry every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes
    },
  },

  // Persist rate-limit counters in Postgres so limits hold across serverless instances.
  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
    storage: "database",
  },

  advanced: {
    cookiePrefix: "wbt",
    useSecureCookies: env.NODE_ENV === "production",
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      secure: env.NODE_ENV === "production",
    },
    ipAddress: {
      // Only list headers overwritten by the hosting edge proxy (e.g. Vercel) to prevent IP spoofing.
      ipAddressHeaders: [
        "x-vercel-forwarded-for",
        "x-forwarded-for",
        "x-real-ip",
      ],
    },
  },

  // nextCookies() must remain last in the plugins array so Server Actions can set cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
