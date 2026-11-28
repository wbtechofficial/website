"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface JoinCommunityButtonProps {
  label?: string;
  showArrow?: boolean;
  className?: string;
  onClick?: () => void;
}

/**
 * Interactive CTA button that opens the community onboarding dialog
 * via a custom window event (or an explicit `onClick` handler).
 */
export function JoinCommunityButton({
  label = "Join the Community",
  showArrow = true,
  className,
  onClick,
}: JoinCommunityButtonProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
      return;
    }
    window.dispatchEvent(new Event("open-onboarding"));
  };

  return (
    <Button
      onClick={handleClick}
      className={cn(
        "h-11 rounded-none px-8 font-semibold text-white text-xs sm:text-sm shadow-sm hover:shadow-md transition-all gap-2 group cursor-pointer inline-flex items-center justify-center",
        className,
      )}
    >
      <span>{label}</span>
      {showArrow && (
        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
      )}
    </Button>
  );
}
