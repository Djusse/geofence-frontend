"use client";

/**
 * Marketing Header - Version 2 : Glassmorphism avec Animations
 * - Effet de verre dépoli renforcé
 * - Bordure lumineuse au scroll
 * - Logo avec animation
 * - Bouton CTA qui pulse
 * - Indicateur de scroll
 * - Menu mobile animé
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Globe, Menu, X, ChevronDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/fonctionnalites", label: "Fonctionnalités" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/documentation-api", label: "Documentation API" },
  { href: "/#faq", label: "FAQ" },
];

export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fermer le menu mobile lors du changement de route
  useEffect(() => {
    setMobileMenuOpen(false);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-primary/20 bg-background/70 backdrop-blur-xl shadow-lg shadow-primary/5"
            : "border-b border-border/40 bg-background/95 backdrop-blur-md"
        )}
      >
        {/* Bordure lumineuse au scroll */}
        <div
          className={cn(
            "absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent transition-opacity duration-500",
            scrolled ? "opacity-100" : "opacity-0"
          )}
          aria-hidden
        />

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo avec animation */}
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight group"
          >
            <div className="relative">
              <Globe
                className={cn(
                  "size-6 text-primary transition-all duration-300 group-hover:scale-110",
                  scrolled && "animate-spin-slow"
                )}
                aria-hidden
              />
              {/* Effet de glow */}
              <div className="absolute inset-0 size-6 bg-primary/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <span className="text-lg group-hover:text-primary transition-colors">
              Geofence
            </span>
          </Link>

          {/* Navigation desktop */}
          <nav
            className="hidden md:flex items-center gap-1 text-sm"
            aria-label="Navigation principale"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-4 py-2 text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-primary/5 group"
                )}
              >
                {link.label}
                {/* Underline animé */}
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-0 h-0.5 bg-primary group-hover:w-[calc(100%-2rem)] transition-all duration-300" />
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "hidden sm:inline-flex hover:bg-primary/5 transition-all"
              )}
            >
              Connexion
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "sm" }),
                "relative overflow-hidden group shadow-md hover:shadow-lg hover:shadow-primary/25 transition-all"
              )}
            >
              {/* Effet de brillance */}
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700" />
              <span className="relative">Commencer gratuitement</span>
              {/* Pulse effect */}
              <span className="absolute inset-0 rounded-lg bg-primary/20 animate-ping opacity-0 group-hover:opacity-75" />
            </Link>

            {/* Menu hamburger mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={cn(
                "md:hidden p-2 rounded-lg hover:bg-primary/5 transition-colors",
                mobileMenuOpen && "bg-primary/10"
              )}
              aria-label="Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="size-5 text-foreground" />
              ) : (
                <Menu className="size-5 text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Indicateur de scroll */}
        <div
          className={cn(
            "absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary via-purple-500 to-primary transition-all duration-300",
            scrolled ? "opacity-100" : "opacity-0"
          )}
          style={{
            width: `${Math.min((window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100, 100)}%`,
          }}
          aria-hidden
        />
      </header>

      {/* Menu mobile avec slide-in */}
      <div
        className={cn(
          "fixed inset-0 z-40 md:hidden transition-all duration-300",
          mobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      >
        {/* Overlay */}
        <div
          className={cn(
            "absolute inset-0 bg-background/80 backdrop-blur-md transition-opacity duration-300",
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden
        />

        {/* Menu panel */}
        <nav
          className={cn(
            "absolute top-16 right-0 w-full max-w-sm bg-card/95 backdrop-blur-xl border-l border-b border-border/60 shadow-2xl transition-transform duration-300 rounded-bl-2xl",
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          )}
          aria-label="Navigation mobile"
        >
          <div className="p-6 space-y-1">
            {NAV_LINKS.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  "block px-4 py-3 text-base font-medium text-muted-foreground hover:text-foreground hover:bg-primary/5 rounded-lg transition-all",
                  mobileMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4"
                )}
                style={{
                  transitionDelay: mobileMenuOpen ? `${index * 50}ms` : "0ms",
                }}
              >
                {link.label}
              </Link>
            ))}

            <div className="pt-4 mt-4 border-t border-border/60 space-y-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full justify-center"
                )}
              >
                Connexion
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "w-full justify-center shadow-lg shadow-primary/25"
                )}
              >
                Commencer gratuitement
              </Link>
            </div>
          </div>
        </nav>
      </div>

      <style jsx>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
      `}</style>
    </>
  );
}
