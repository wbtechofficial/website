import { BrandLogo } from "@/components/custom/brand-logo";
import { ThemeToggleDropdown } from "@/components/custom/theme-toggle-dropdown";
import { SocialIcon } from "@/components/custom/social-icon";
import { UserMenu } from "@/components/auth/user-menu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur-md supports-backdrop-filter:bg-background/60 transition-colors">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <BrandLogo size="md" />
        </div>

        {/* Action Buttons (Right) */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href="https://github.com/wbtechofficial"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-card/60 text-foreground hover:bg-muted hover:text-primary transition-all duration-200 shadow-xs group"
            aria-label="GitHub Organization"
            title="GitHub Organization"
          >
            <SocialIcon name="github" size="sm" colorPopOnHover={false} />
          </a>

          <ThemeToggleDropdown />

          <UserMenu />
        </div>
      </div>
    </header>
  );
}
