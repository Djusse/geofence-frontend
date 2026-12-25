"use client";

import Link from "next/link";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function MarketingFooter() {
  const m = useMarketingContent();
  const annee = new Date().getFullYear();

  const liensProduit = [
    { href: "/fonctionnalites", label: m.nav.features },
    { href: "/tarifs", label: m.nav.pricing },
    { href: "/documentation-api", label: m.nav.apiDocs },
  ];

  const liensCompte = [
    { href: "/register", label: m.footer.register },
    { href: "/login", label: m.footer.login },
    { href: "/dashboard", label: m.footer.dashboard },
  ];

  const liensLegaux = [
    { href: "/cgu", label: m.footer.terms },
    { href: "/confidentialite", label: m.footer.privacy },
  ];

  return (
    <footer className="mt-auto border-t border-[#f35704]/20 bg-[#061939]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <GeofenceLogo
              textClassName="text-white"
              iconTint="orange"
              iconClassName="size-[2.1rem]"
            />
            <p className="mt-3 text-sm text-[#eaeaec]/70 max-w-xs leading-relaxed">
              {m.footer.tagline}
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#eaeaec]/50 mb-4">
              {m.footer.product}
            </p>
            <ul className="space-y-2.5">
              {liensProduit.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-[#eaeaec]/70 hover:text-[#f35704] transition-colors duration-150"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#eaeaec]/50 mb-4">
              {m.footer.account}
            </p>
            <ul className="space-y-2.5">
              {liensCompte.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-[#eaeaec]/70 hover:text-[#f35704] transition-colors duration-150"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#eaeaec]/50 mb-4">
              {m.footer.contact}
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="mailto:contact@geofence.io"
                  className="text-sm text-[#eaeaec]/70 hover:text-[#f35704] transition-colors duration-150"
                >
                  contact@geofence.io
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@geofence.io"
                  className="text-sm text-[#eaeaec]/70 hover:text-[#f35704] transition-colors duration-150"
                >
                  support@geofence.io
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="my-8 h-px bg-[#eaeaec]/10" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#eaeaec]/45">
            &copy; {annee} Yeofencer. {m.footer.copyright}
          </p>
          <div className="flex gap-5">
            {liensLegaux.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-xs text-[#eaeaec]/45 hover:text-[#f35704] transition-colors duration-150"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
