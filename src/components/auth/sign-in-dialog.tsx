"use client";

import { useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SignInContent } from "@/components/auth/sign-in-card";

interface SignInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  callbackURL?: string;
  initialError?: string | null;
}

/**
 * Portal-rendered sign-in popup modal triggered from the main page / navbar.
 * Uses DialogContent -> DialogPortal (@base-ui/react/dialog) to render at the root layer.
 */
export function SignInDialog({
  open,
  onOpenChange,
  callbackURL = "/",
  initialError,
}: SignInDialogProps) {
  useEffect(() => {
    const handleOpenEvent = () => onOpenChange(true);
    window.addEventListener("open-sign-in", handleOpenEvent);
    return () => window.removeEventListener("open-sign-in", handleOpenEvent);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden rounded-2xl border border-border/70 bg-card/95 p-7 shadow-2xl backdrop-blur-xl sm:max-w-[420px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-teal to-coral"
        />
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-xl font-semibold tracking-tight text-foreground">
            Welcome back
          </DialogTitle>
          <DialogDescription className="sr-only">
            Sign in to WestBengal Tech using Google or GitHub.
          </DialogDescription>
        </DialogHeader>
        <SignInContent
          callbackURL={callbackURL}
          initialError={initialError}
          isDialog
        />
      </DialogContent>
    </Dialog>
  );
}
