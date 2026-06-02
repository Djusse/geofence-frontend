"use client";

import Link from "next/link";
import { HelpCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const LIENS_AIDE: Record<string, { titre: string; href: string }[]> = {
  "/dashboard": [
    { titre: "Premiers pas", href: "/dashboard" },
    { titre: "Créer un objet", href: "/objects" },
  ],
  "/objects": [
    { titre: "Configurer un paramètre", href: "/objects" },
    { titre: "Intégrer un dispositif", href: "/objects" },
  ],
  "/alerts": [
    { titre: "Filtrer les alertes", href: "/alerts" },
    { titre: "Notifications e-mail", href: "/profil" },
  ],
  default: [
    { titre: "Documentation", href: "/" },
    { titre: "Support", href: "/" },
  ],
};

interface ContextualHelpProps {
  pathname: string;
}

export function ContextualHelp({ pathname }: ContextualHelpProps) {
  const base = pathname.split("/").slice(0, 2).join("/") || "/dashboard";
  const liens = LIENS_AIDE[base] ?? LIENS_AIDE.default;

  return (
    <Popover>
      <PopoverTrigger
        className="gf-touch-target hidden sm:inline-flex size-9 items-center justify-center rounded-lg hover:bg-muted"
        aria-label="Aide contextuelle"
      >
        <HelpCircle className="size-5" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56">
        <p className="text-sm font-medium mb-2">Aide</p>
        <ul className="space-y-1">
          {liens.map((l) => (
            <li key={l.titre}>
              <Link
                href={l.href}
                className="text-sm text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              >
                {l.titre}
              </Link>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

export default ContextualHelp;
