import Link from "next/link";
import { MapPin, Heart, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-gradient-to-b from-navy via-[#051633] to-navy border-t border-white/10 text-ice/80 mt-16 transition-colors">
      <div className="container mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12 pb-12 border-b border-white/10">
          {/* Brand & Community Details (Spans 2 columns on desktop) */}
          <div className="lg:col-span-2 flex flex-col justify-between space-y-4">
            <div>
              {/* Always Light Logo for Dark Footer */}
              <Link href="/" className="inline-block group">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/brand-logo/west-bengal-tech-full-light.svg"
                  alt="westbengal.tech"
                  className="h-8 sm:h-9 w-auto transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>

              <p className="mt-4 text-xs sm:text-sm text-ice/60 leading-relaxed max-w-sm font-normal">
                An open digital community unifying West Bengal&apos;s
                engineering talent. Discover deep-tech startups, explore regional
                open-source projects, and connect with technology opportunities.
              </p>

              {/* Community Location & Sponsorship Pill */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium">
                <span className="inline-flex items-center gap-1 bg-white/5 text-ice/80 px-2.5 py-1 rounded-md border border-white/10">
                  <MapPin className="h-3 w-3 text-primary" /> Kolkata
                </span>
                <span className="inline-flex items-center gap-1 bg-white/5 text-ice/80 px-2.5 py-1 rounded-md border border-white/10">
                  <Sparkles className="h-3 w-3 text-coral" /> West Bengal Tech
                  Guild
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Metadata */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ice/50 font-normal">
          <p>
            © {new Date().getFullYear()} westbengal.tech initiative. Built for
            the developer community.
          </p>
          <p className="flex items-center gap-1">
            Crafted with{" "}
            <Heart className="h-3.5 w-3.5 fill-coral text-coral inline" /> by{" "}
            <a
              href="https://github.com/reactkolkata"
              target="_blank"
              rel="noreferrer"
              className="text-ice/80 font-medium hover:text-white underline"
            >
              React Kolkata Team
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
