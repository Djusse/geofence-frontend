import Link from "next/link";
import { GeofenceLogo } from "@/components/branding/GeofenceLogo";

const LIENS_PRODUIT = [
  { href: "/fonctionnalites", label: "Fonctionnalités" },
  { href: "/tarifs", label: "Tarifs" },
  { href: "/documentation-api", label: "Documentation API" },
];

const LIENS_COMPTE = [
  { href: "/register", label: "Inscription" },
  { href: "/login", label: "Connexion" },
  { href: "/dashboard", label: "Tableau de bord" },
];

const LIENS_LEGAUX = [
  { href: "/cgu", label: "CGU" },
  { href: "/confidentialite", label: "Confidentialité" },
];

export function MarketingFooter() {
  const annee = new Date().getFullYear();

  return (
    <footer
      className="mt-auto border-t border-white/[0.06]"
      style={{ background: "#080c14" }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <GeofenceLogo textClassName="text-white" />
            <p className="mt-3 text-sm text-slate-500 max-w-xs leading-relaxed">
              Monitoring intelligent pour objets connectés — alertes, cartes et API
              en temps réel.
            </p>
          </div>

          {/* Produit */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
              Produit
            </p>
            <ul className="space-y-2.5">
              {LIENS_PRODUIT.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Compte */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
              Compte
            </p>
            <ul className="space-y-2.5">
              {LIENS_COMPTE.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-4">
              Contact
            </p>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="mailto:contact@geofence.io"
                  className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                >
                  contact@geofence.io
                </a>
              </li>
              <li>
                <a
                  href="mailto:support@geofence.io"
                  className="text-sm text-slate-400 hover:text-white transition-colors duration-150"
                >
                  support@geofence.io
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Séparateur */}
        <div className="my-8 h-px bg-white/[0.06]" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600">
            &copy; {annee} Geofence. Tous droits réservés.
          </p>
          <div className="flex gap-5">
            {LIENS_LEGAUX.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-xs text-slate-600 hover:text-slate-400 transition-colors duration-150"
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
