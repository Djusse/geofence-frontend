"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";
import { MARKETING_CTA } from "@/lib/marketing-theme";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function MarketingHeader() {
  const m = useMarketingContent();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/fonctionnalites", label: m.nav.features },
    { href: "/tarifs", label: m.nav.pricing },
    { href: "/documentation-api", label: m.nav.apiDocs },
    { href: "/#faq", label: m.nav.faq },
  ];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(y > 24);
      setScrollProgress(max > 0 ? Math.min((y / max) * 100, 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <div className="sticky top-4 z-50 w-full px-4 sm:px-6">
        <header
          className={cn(
            "mx-auto w-full max-w-7xl transition-all duration-500",
            scrolled && "scale-[0.98]"
          )}
        >
          <div className="w-full relative flex h-14 items-center justify-between rounded-full border-[3px] border-white bg-white/95 backdrop-blur-xl shadow-[0_15px_40px_rgba(6,25,57,0.08)] overflow-hidden">
            <div
              aria-hidden
              className="absolute bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#f35704] to-[#061939] transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />

            <div className="hidden md:flex w-full h-full items-center justify-between">
              <div className="flex flex-1 h-full bg-white items-center pl-5 pr-2">
                <GeofenceLogo
                  className="shrink-0 px-1 py-1"
                  textClassName="text-[14px] font-extrabold text-[#061939]"
                  iconTint="night"
                  iconClassName="size-[35px]"
                />
                <div className="flex flex-1 items-center justify-center gap-2 lg:gap-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="group/item px-4 py-1.5 transition-all relative select-none text-[13px] font-semibold text-[#061939]/75 hover:text-[#f35704]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>

              <svg
                viewBox="0 0 40 100"
                preserveAspectRatio="none"
                className="h-full w-10 text-white shrink-0 fill-current -mr-[1px]"
              >
                <path d="M 0 0 C 25 0, 15 100, 40 100 H 0 Z" />
              </svg>

              <div className="flex h-full items-center gap-1 pr-4 pl-2 shrink-0">
                <LanguageSwitcher variant="marketing" />
                <Link href="/login" className={cn(MARKETING_CTA, "shrink-0 px-5 py-1.5 gap-1.5 group")}>
                  {m.nav.login}
                  <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="md:hidden flex w-full h-full items-center justify-between bg-white px-4 sm:px-6">
              <GeofenceLogo
                className="shrink-0"
                textClassName="text-[12.5px] font-extrabold text-[#061939]"
                iconTint="night"
                iconClassName="size-[30px]"
              />

              <div className="flex items-center gap-1">
                <LanguageSwitcher variant="marketing" />
                <button
                  type="button"
                  onClick={() => setMobileOpen((v) => !v)}
                  aria-label={mobileOpen ? m.header.closeMenu : m.header.openMenu}
                  className="relative flex size-9 items-center justify-center rounded-full border transition-all duration-200 bg-white border-[#d4d4d8] shadow-sm"
                >
                  <Menu
                    className={cn(
                      "size-4.5 text-[#061939]/70 absolute transition-all duration-300",
                      mobileOpen ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
                    )}
                    aria-hidden
                  />
                  <X
                    className={cn(
                      "size-4.5 text-[#061939]/70 absolute transition-all duration-300",
                      mobileOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
                    )}
                    aria-hidden
                  />
                </button>
              </div>
            </div>
          </div>
        </header>
      </div>

      <div
        aria-hidden
        onClick={() => setMobileOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 dark:bg-black/70 backdrop-blur-sm md:hidden transition-opacity duration-300",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={m.header.navMenu}
        className={cn(
          "fixed top-[6.5rem] inset-x-3 z-50 md:hidden rounded-2xl border border-[#d4d4d8] bg-white/95 backdrop-blur-xl shadow-2xl transition-all duration-300 origin-top",
          mobileOpen
            ? "opacity-100 scale-y-100 translate-y-0"
            : "opacity-0 scale-y-95 -translate-y-2 pointer-events-none"
        )}
      >
        <div className="p-4 space-y-1">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200",
                  active
                    ? "bg-white text-[#061939] shadow-sm"
                    : "text-[#061939]/70 hover:text-[#f35704] hover:bg-white/80"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="mx-4 h-px bg-[#f0f0f2]" />

        <div className="p-4">
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center rounded-xl border border-[#d4d4d8] bg-white py-3 text-sm font-semibold text-[#061939] hover:bg-[#eaeaec]/30 hover:text-[#f35704] transition-all duration-200"
          >
            {m.nav.login}
          </Link>
        </div>
      </div>
    </>
  );
}
