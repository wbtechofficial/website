"use client";

import { useState } from "react";
import { AlertCircle, Loader2, ShieldCheck } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/custom/brand-logo";
import { cn } from "@/lib/utils";

type OAuthProvider = "google" | "github";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  access_denied: "Sign-in was cancelled. Please try again when you're ready.",
  unable_to_link_account:
    "We couldn't link this account automatically. Please sign in with your original provider.",
  email_not_found:
    "Your OAuth provider did not share a verified email address. Please ensure your email is verified and try again.",
  state_mismatch:
    "Your sign-in session expired. Please try signing in again.",
};

function getErrorMessage(code: string | null | undefined): string | null {
  if (!code) return null;
  return (
    OAUTH_ERROR_MESSAGES[code] ??
    "Authentication failed. Please try again or use another provider."
  );
}

interface SignInContentProps {
  callbackURL: string;
  initialError?: string | null;
  isDialog?: boolean;
}

export function SignInContent({
  callbackURL,
  initialError,
  isDialog = false,
}: SignInContentProps) {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(
    null,
  );
  const [error, setError] = useState<string | null>(
    getErrorMessage(initialError),
  );

  async function handleOAuthSignIn(provider: OAuthProvider) {
    setError(null);
    setLoadingProvider(provider);

    try {
      const result = await authClient.signIn.social({
        provider,
        callbackURL,
      });

      if (result?.error) {
        setError(
          result.error.message ??
            "Could not start sign-in. Please try again.",
        );
        setLoadingProvider(null);
      }
    } catch {
      setError("Network error while connecting to the authentication server.");
      setLoadingProvider(null);
    }
  }

  return (
    <div className="relative flex flex-col">
      <div className="mb-7 flex flex-col items-center text-center">
        <div className="mb-4 rounded-xl border border-border/60 bg-muted/40 px-3.5 py-2 shadow-2xs">
          <BrandLogo size="sm" />
        </div>
        {!isDialog && (
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Welcome back
          </h1>
        )}
        <p
          className={cn(
            "text-sm text-muted-foreground leading-relaxed max-w-[30ch]",
            !isDialog && "mt-1.5",
          )}
        >
          Sign in to WestBengal Tech with your Google or GitHub account.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-left text-xs sm:text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 w-full justify-center gap-3 rounded-xl border-border/80 bg-background/90 text-sm font-medium shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/70 hover:shadow-sm cursor-pointer"
          disabled={loadingProvider !== null}
          onClick={() => handleOAuthSignIn("google")}
        >
          {loadingProvider === "google" ? (
            <Loader2 className="size-4 animate-spin text-primary" />
          ) : (
            <GoogleIcon />
          )}
          <span>Continue with Google</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11 w-full justify-center gap-3 rounded-xl border-border/80 bg-background/90 text-sm font-medium shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-muted/70 hover:shadow-sm cursor-pointer"
          disabled={loadingProvider !== null}
          onClick={() => handleOAuthSignIn("github")}
        >
          {loadingProvider === "github" ? (
            <Loader2 className="size-4 animate-spin text-primary" />
          ) : (
            <GitHubIcon />
          )}
          <span>Continue with GitHub</span>
        </Button>
      </div>

      <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5 text-primary/80" />
        <span>Verified OAuth only · No password required</span>
      </div>
    </div>
  );
}

interface SignInCardProps {
  callbackURL: string;
  initialError?: string | null;
}

export function SignInCard({ callbackURL, initialError }: SignInCardProps) {
  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border/70 bg-card/95 p-8 shadow-xl backdrop-blur-md">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-teal to-coral"
      />
      <SignInContent callbackURL={callbackURL} initialError={initialError} />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.385-1.335-1.755-1.335-1.755-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}
