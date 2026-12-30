"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";
import { MARKETING_CTA, MARKETING_CTA_LG, MARKETING_CTA_OUTLINE_LG } from "@/lib/marketing-theme";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useMarketingContent } from "@/hooks/useMarketingContent";

/** Pages ouvertes par un bandeau bleu nuit, que l'en-tête prolonge. */
const DARK_TOP = new Set(["/", "/fonctionnalites", "/tarifs", "/documentation-api"]);

export function MarketingHeader() {
  const m = useMarketingContent();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/fonctionnalites", label: m.nav.features },
    { href: "/tarifs", label: m.nav.pricing },
    { href: "/documentation-api", label: m.nav.apiDocs },
    { href: "/#faq", label: m.nav.faq },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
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

  // Le menu mobile s'ouvre sur un panneau blanc : l'en-tête le suit.
  const onDark = DARK_TOP.has(pathname) && !mobileOpen;
  const glass = scrolled && !mobileOpen;

  const linkClass = (href: string) =>
    cn(
      "relative rounded-md py-1 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B00]",
      pathname === href &&
        "after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#FF6B00]",
      onDark
        ? cn("hover:text-white", pathname === href ? "text-white" : "text-white/80")
        : cn("hover:text-[#0F172A]", pathname === href ? "text-[#0F172A]" : "text-[#0F172A]/70")
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        glass && "backdrop-blur-md backdrop-saturate-150",
        onDark
          ? cn("text-white", glass ? "border-white/10 bg-[#0F172A]/90" : "border-transparent bg-[#0F172A]")
          : cn(glass ? "bg-white/80" : "bg-white", scrolled || mobileOpen ? "border-[#0F172A]/10" : "border-transparent")
      )}
    >
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:h-[5.5rem] xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <GeofenceLogo
          className="-ml-1.5 gap-2.5 xl:justify-self-start"
          iconTint={onDark ? "orange" : "default"}
          textClassName={cn(
            "gf-display text-[1.6rem] font-bold lg:text-[1.85rem]",
            onDark ? "text-white" : "text-[#0F172A]"
          )}
          iconClassName="size-12 group-hover:scale-100 lg:size-[3.75rem]"
        />

        <nav className="hidden items-center gap-7 lg:flex xl:gap-10" aria-label={m.header.navMenu}>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex xl:gap-5 xl:justify-self-end">
          <LanguageSwitcher variant="marketing" onDark={onDark} />
          <Link href="/login" className={linkClass("/login")}>
            {m.nav.login}
          </Link>
          <Link
            href="/register"
            className={cn(MARKETING_CTA, onDark && "bg-white text-[#0F172A] hover:bg-[#eaeaec]")}
          >
            {m.footer.register}
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? m.header.closeMenu : m.header.openMenu}
          aria-expanded={mobileOpen}
          className="-mr-2 flex size-11 items-center justify-center rounded-full lg:hidden"
        >
          {mobileOpen ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label={m.header.navMenu}
          className="absolute inset-x-0 top-full h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-[#0F172A]/12 bg-white px-5 pb-8 pt-2 sm:px-8 lg:hidden"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              aria-current={pathname === link.href ? "page" : undefined}
              className="gf-display block border-b border-[#0F172A]/12 py-5 text-2xl font-semibold aria-[current=page]:text-[#c24403]"
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-8 flex flex-col gap-3">
            <Link href="/register" className={MARKETING_CTA_LG}>
              {m.hero.ctaStart}
            </Link>
            <Link href="/login" className={MARKETING_CTA_OUTLINE_LG}>
              {m.nav.login}
            </Link>
          </div>
          <div className="mt-6">
            <LanguageSwitcher variant="marketing" />
          </div>
        </nav>
      )}
    </header>
  );
}
