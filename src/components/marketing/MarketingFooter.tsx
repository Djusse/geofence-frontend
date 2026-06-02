import Link from "next/link";
import { Globe } from "lucide-react";
import { Separator } from "@/components/ui/separator";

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
    <footer className="border-t bg-muted/30 mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold">
              <Globe className="size-5 text-primary" aria-hidden />
              Geofence
            </Link>
            <p className="mt-3 text-sm text-muted-foreground max-w-xs">
              Monitoring intelligent pour objets connectés — alertes, cartes et API
              en temps réel.
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold mb-3">Produit</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {LIENS_PRODUIT.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold mb-3">Compte</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {LIENS_COMPTE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold mb-3">Contact</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <a href="mailto:contact@geofence.io" className="hover:text-foreground">
                  contact@geofence.io
                </a>
              </li>
              <li>
                <a href="mailto:support@geofence.io" className="hover:text-foreground">
                  support@geofence.io
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>&copy; {annee} Geofence. Tous droits réservés.</p>
          <div className="flex gap-4">
            {LIENS_LEGAUX.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
