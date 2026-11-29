"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, LogIn, LogOut, User as UserIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { SignInDialog } from "@/components/auth/sign-in-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserMenuProps {
  initialUser?: {
    name: string;
    email: string;
    image?: string | null;
  } | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserMenu({ initialUser }: UserMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [redirectTarget, setRedirectTarget] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user ?? initialUser;
  const callbackURL = redirectTarget ?? (pathname || "/");

  useEffect(() => {
    if (user) return;
    const params = new URLSearchParams(window.location.search);
    const authParam = params.get("auth");
    const errorParam = params.get("error");
    const rawCallback = params.get("callbackURL");

    if (
      rawCallback &&
      rawCallback.startsWith("/") &&
      !rawCallback.startsWith("//") &&
      !rawCallback.includes("\\")
    ) {
      setRedirectTarget(rawCallback);
    }

    if (errorParam) {
      setAuthError(errorParam);
      setIsSignInOpen(true);
    } else if (authParam === "sign-in") {
      setIsSignInOpen(true);
    }
  }, [user]);

  if (!user) {
    return (
      <>
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsSignInOpen(true)}
          className="h-9 gap-1.5 rounded-lg border-border/60 bg-card/60 px-3.5 text-sm font-medium text-foreground shadow-xs transition-all duration-200 hover:bg-muted hover:text-primary cursor-pointer"
        >
          <LogIn className="size-3.5" />
          <span>Sign in</span>
        </Button>

        <SignInDialog
          open={isSignInOpen}
          onOpenChange={setIsSignInOpen}
          callbackURL={callbackURL}
          initialError={authError}
        />
      </>
    );
  }

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");
            router.refresh();
          },
        },
      });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-border/60 bg-card/60 px-2.5 text-sm font-medium text-foreground shadow-xs transition-all duration-200 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
      >
        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            className="size-6 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {getInitials(user.name)}
          </span>
        )}
        <span className="hidden max-w-28 truncate sm:inline">{user.name}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
          <span className="truncate text-sm font-medium text-foreground">
            {user.name}
          </span>
          <span className="truncate text-xs font-normal text-muted-foreground">
            {user.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer"
        >
          <LayoutDashboard className="mr-2 size-4" />
          <span>Dashboard</span>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer"
        >
          <UserIcon className="mr-2 size-4" />
          <span>Profile</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isSigningOut}
          onClick={handleSignOut}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <LogOut className="mr-2 size-4" />
          <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
