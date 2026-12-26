"use client";

import { LOCALE_LABELS, type Locale } from "@/i18n";
import { Building2, Calendar, Mail, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { RoleUtilisateur } from "@/types/auth";
import { cn } from "@/lib/utils";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

const ROLE_VARIANT: Record<
  RoleUtilisateur,
  "default" | "secondary" | "outline"
> = {
  [RoleUtilisateur.PARTICULIER]: "secondary",
  [RoleUtilisateur.PLATEFORME_ADMIN]: "default",
  [RoleUtilisateur.SUPERADMIN]: "outline",
};

export function ProfileSummary() {
  const { utilisateur, isParticulier } = useAuth();
  const p = useAppContent().profile;
  const { locale } = useI18n();

  if (!utilisateur) return null;

  const roleLabel = {
    [RoleUtilisateur.PARTICULIER]: p.roles.particulier,
    [RoleUtilisateur.PLATEFORME_ADMIN]: p.roles.plateformeAdmin,
    [RoleUtilisateur.SUPERADMIN]: p.roles.superadmin,
  };

  const initiales = `${utilisateur.prenom[0] ?? ""}${utilisateur.nom[0] ?? ""}`.toUpperCase();
  const dateInscription = new Date(utilisateur.createdAt).toLocaleDateString(
    toIntlLocale(locale),
    { day: "numeric", month: "long", year: "numeric" }
  );

  return (
    <Card className="overflow-visible border-primary/15 bg-gradient-to-br from-primary/5 via-card to-card shadow-sm">
      <CardContent className="pt-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-20 border-2 border-primary/20 shadow-md">
            <AvatarFallback
              className={cn(
                "bg-primary/10 text-primary text-xl font-semibold",
                isParticulier && "bg-[#f35704] text-white"
              )}
            >
              {initiales}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {utilisateur.prenom} {utilisateur.nom}
              </h2>
              <Badge
                variant={ROLE_VARIANT[utilisateur.role]}
                className={cn(
                  isParticulier &&
                    "border-[#f35704]/20 bg-[#fff5ee] text-[#f35704] hover:bg-[#fff5ee]"
                )}
              >
                {utilisateur.role === RoleUtilisateur.PLATEFORME_ADMIN && (
                  <Building2 className="mr-1 size-3" aria-hidden />
                )}
                {utilisateur.role === RoleUtilisateur.SUPERADMIN && (
                  <Shield className="mr-1 size-3" aria-hidden />
                )}
                {roleLabel[utilisateur.role]}
              </Badge>
            </div>

            <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-6">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Mail className="size-4 shrink-0 text-primary/70" aria-hidden />
                <span className="truncate">{utilisateur.email}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-4 shrink-0 text-primary/70" aria-hidden />
                {p.summary.memberSince(dateInscription)}
              </span>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 grid gap-3 border-t border-border/60 pt-5",
            "sm:grid-cols-3"
          )}
        >
          <div className="rounded-lg bg-background/60 px-3 py-2.5 ring-1 ring-border/60">
            <p className="text-xs text-muted-foreground">{p.summary.language}</p>
            <p className="text-sm font-medium">
              {LOCALE_LABELS[utilisateur.preferences.langue as Locale] ?? utilisateur.preferences.langue}
            </p>
          </div>
          <div className="rounded-lg bg-background/60 px-3 py-2.5 ring-1 ring-border/60">
            <p className="text-xs text-muted-foreground">{p.summary.timezone}</p>
            <p className="text-sm font-medium truncate">
              {utilisateur.preferences.fuseauHoraire}
            </p>
          </div>
          <div className="rounded-lg bg-background/60 px-3 py-2.5 ring-1 ring-border/60">
            <p className="text-xs text-muted-foreground">{p.summary.emailNotifications}</p>
            <p className="text-sm font-medium">
              {utilisateur.preferences.notificationsEmail
                ? p.summary.notificationsOn
                : p.summary.notificationsOff}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default ProfileSummary;
