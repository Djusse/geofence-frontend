"use client";

/**
 * SuperAdminAccessInfo — affiche les informations d'accès spécifiques au SuperAdmin.
 * Remplace les sections mot de passe et suppression de compte qui n'ont pas de sens
 * pour un compte qui se connecte exclusivement via magic link.
 */

import { KeyRound, Link2, ShieldCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SuperAdminAccessInfo() {
  return (
    <Card className="overflow-visible border-primary/20 bg-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm">
          <ShieldCheck className="size-5 text-primary" aria-hidden />
          Mode de connexion SuperAdmin
        </CardTitle>
        <CardDescription>
          Ce compte utilise un accès sécurisé par lien unique — aucun mot de passe n&apos;est utilisé.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/70 p-3">
          <Link2 className="size-4 mt-0.5 shrink-0 text-primary" aria-hidden />
          <div>
            <p className="text-sm font-medium">Accès par magic link</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              La connexion se fait via un lien signé HMAC envoyé directement par le serveur.
              En mode permanent, le lien reste valide tant que la clé de signature serveur
              ({`GEOFENCE_ADMIN_LINK_SECRET`}) n&apos;a pas changé.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/70 p-3">
          <KeyRound className="size-4 mt-0.5 shrink-0 text-primary" aria-hidden />
          <div>
            <p className="text-sm font-medium">Pas de mot de passe</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Aucun mot de passe n&apos;est associé à ce compte. Pour régénérer ou révoquer le lien
              d&apos;accès, utilisez les commandes décrites dans <code className="font-mono text-[11px] bg-muted px-1 rounded">SUPERADMIN_ACCESS.md</code>.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default SuperAdminAccessInfo;
