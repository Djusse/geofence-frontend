"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";

const NAV_LINKS = [
  { href: "/fonctionnalites", label: "Fonctionnalités" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/documentation-api", label: "Docs API" },
  { href: "/#faq", label: "FAQ" },
];



export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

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

  /* Fermer le menu mobile sur navigation */
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  /* Bloquer le scroll quand menu mobile ouvert */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Full-width sticky wrapper so mx-auto works on a sticky element */}
      <div className="sticky top-4 z-50 w-full px-4 sm:px-6">
      <header
        className={cn(
          "mx-auto w-full max-w-7xl transition-all duration-500",
          scrolled && "scale-[0.98]"
        )}
      >
        <div className="w-full relative flex h-14 items-center justify-between rounded-full border-[3px] border-white/90 dark:border-white/[0.08] bg-[#cde2f4]/50 dark:bg-[#111927]/60 backdrop-blur-xl shadow-[0_15px_40px_rgba(0,0,0,0.06)] overflow-hidden">
          
          {/* Ligne de progression scroll */}
          <div
            aria-hidden
            className="absolute bottom-0 left-0 h-[2.5px] bg-gradient-to-r from-[#2fd5aa] via-[#fbbf24] to-[#f43f5e] transition-all duration-150"
            style={{ width: `${scrollProgress}%` }}
          />

          {/* Desktop Layout */}
          <div className="hidden md:flex w-full h-full items-center justify-between">
            {/* Left section: Logo as a floating white pill */}
            <div className="flex h-full items-center pl-6 pr-2 shrink-0">
              <GeofenceLogo
                className="bg-white dark:bg-[#111625] px-5 py-1.5 rounded-full border border-slate-200/50 dark:border-white/[0.08] shadow-sm hover:scale-105 active:scale-95 transition-all duration-300"
                textClassName="text-[14px] font-extrabold text-slate-900 dark:text-white"
                iconClassName="size-7"
              />
            </div>

            {/* Left Wave S-Curve */}
            <svg
              viewBox="0 0 40 100"
              preserveAspectRatio="none"
              className="h-full w-10 text-white dark:text-[#080c14] shrink-0 fill-current -ml-[1px]"
            >
              <path d="M 40 0 C 15 0, 25 100, 0 100 H 40 Z" />
            </svg>

            {/* Middle Section: Nav links on white/dark background */}
            <div className="flex-1 h-full bg-white dark:bg-[#080c14] flex items-center justify-center gap-2 lg:gap-6 px-4">
              {NAV_LINKS.map((link) => {
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group/item px-4 py-1.5 transition-all relative select-none text-[13px] font-semibold text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400"
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>

            {/* Right Wave S-Curve */}
            <svg
              viewBox="0 0 40 100"
              preserveAspectRatio="none"
              className="h-full w-10 text-white dark:text-[#080c14] shrink-0 fill-current -mr-[1px]"
            >
              <path d="M 0 0 C 25 0, 15 100, 40 100 H 0 Z" />
            </svg>

            {/* Right section: Action button as a floating white pill */}
            <div className="flex h-full items-center pr-6 pl-2 shrink-0">
              <Link
                href="/login"
                className="group flex items-center justify-center gap-1.5 rounded-full bg-white dark:bg-[#111625] px-6 py-1.5 border border-slate-200/50 dark:border-white/[0.08] shadow-sm transition-transform duration-300 hover:scale-105 active:scale-95 shrink-0 text-slate-800 dark:text-white"
              >
                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Connexion
                </span>
                <ArrowRight className="size-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden flex w-full h-full items-center justify-between px-6">
            <GeofenceLogo
              className="bg-white dark:bg-[#111625] px-4 py-1.5 rounded-full border border-slate-200/50 dark:border-white/[0.08] shadow-sm shrink-0"
              textClassName="text-[12.5px] font-extrabold text-slate-900 dark:text-white"
              iconClassName="size-6"
            />

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
              className={cn(
                "relative flex size-9 items-center justify-center rounded-full border transition-all duration-200 bg-white dark:bg-[#111625] border-slate-200 dark:border-white/[0.08] shadow-sm"
              )}
            >
              <Menu
                className={cn(
                  "size-4.5 text-slate-600 dark:text-slate-300 absolute transition-all duration-300",
                  mobileOpen ? "opacity-0 rotate-90 scale-50" : "opacity-100 rotate-0 scale-100"
                )}
                aria-hidden
              />
              <X
                className={cn(
                  "size-4.5 text-slate-600 dark:text-slate-300 absolute transition-all duration-300",
                  mobileOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-50"
                )}
                aria-hidden
              />
            </button>
          </div>

        </div>
      </header>
      </div>

      {/* ── Menu mobile ── */}
      {/* Overlay */}
      <div
        aria-hidden
        onClick={() => setMobileOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/50 dark:bg-black/70 backdrop-blur-sm md:hidden transition-opacity duration-300",
          mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navigation"
        className={cn(
          "fixed top-[6.5rem] inset-x-3 z-50 md:hidden rounded-2xl border border-slate-200/80 dark:border-white/[0.1] bg-white/95 dark:bg-[#0d1220]/95 backdrop-blur-xl shadow-2xl transition-all duration-300 origin-top",
          mobileOpen
            ? "opacity-100 scale-y-100 translate-y-0"
            : "opacity-0 scale-y-95 -translate-y-2 pointer-events-none"
        )}
      >
        <div className="p-4 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200",
                  active
                    ? "bg-slate-100 dark:bg-white/[0.06] text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Séparateur */}
        <div className="mx-4 h-px bg-slate-100 dark:bg-white/[0.06]" />

        {/* Actions */}
        <div className="p-4">
          <Link
            href="/login"
            onClick={() => setMobileOpen(false)}
            className="flex w-full items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] py-3 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08] hover:text-slate-900 dark:hover:text-white transition-all duration-200"
          >
            Connexion
          </Link>
        </div>
      </div>
    </>
  );
}
