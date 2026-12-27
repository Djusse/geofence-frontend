"use client";

/** Page Profil, commune aux trois rôles : tout sur une seule colonne, sans onglet. */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { AccountDeletionDialog } from "@/components/profile/AccountDeletionDialog";
import { ProfileIdentity } from "@/components/profile/ProfileIdentity";
import { ProfilePreferences } from "@/components/profile/ProfilePreferences";
import { ProfileSecurity } from "@/components/profile/ProfileSecurity";
import { Bloc } from "@/components/profile/rows";
import { useAppContent } from "@/hooks/useAppContent";
import { useAuth } from "@/hooks/useAuth";
import { useOnboarding } from "@/hooks/useOnboarding";
import { intlLocale, tr } from "@/i18n/tr";
import { RoleUtilisateur } from "@/types/auth";

const LIEN = "flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-sm font-medium text-[#061939] transition-colors hover:bg-muted/50 sm:px-5";

export default function ProfilPage() {
  const { utilisateur, isParticulier } = useAuth();
  const { roles } = useAppContent().profile;
  const { relancer } = useOnboarding();
  const router = useRouter();
  if (!utilisateur) return null;

  const role = {
    [RoleUtilisateur.PARTICULIER]: roles.particulier,
    [RoleUtilisateur.PLATEFORME_ADMIN]: roles.plateformeAdmin,
    [RoleUtilisateur.SUPERADMIN]: roles.superadmin,
  }[utilisateur.role];
  const inscription = new Date(utilisateur.createdAt).toLocaleDateString(intlLocale(), { month: "long", year: "numeric" });

  return (
    <Container variant="narrow" className="space-y-8 pb-10">
      <header className="flex items-center gap-4">
        <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#061939] text-xl font-semibold text-white">
          {`${utilisateur.prenom[0] ?? ""}${utilisateur.nom[0] ?? ""}`.toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold tracking-tight text-[#061939]">{utilisateur.prenom} {utilisateur.nom}</h1>
          <p className="text-sm text-muted-foreground">{role} · {tr("inscrit en {0}", inscription)}</p>
        </div>
      </header>

      <ProfileIdentity />
      <ProfilePreferences />
      <ProfileSecurity />

      <Bloc titre={tr("Aide")}>
        <button type="button" className={`${LIEN} rounded-t-2xl`} onClick={() => { relancer(); router.push("/dashboard"); }}>
          {tr("Revoir la visite guidée")}<ChevronRight className="size-4 text-muted-foreground" aria-hidden />
        </button>
        <Link href="/#faq" target="_blank" className={`${LIEN} last:rounded-b-2xl`}>
          {tr("Questions fréquentes")}<ChevronRight className="size-4 text-muted-foreground" aria-hidden />
        </Link>
        {!isParticulier && (
          <Link href="/documentation-api" target="_blank" className={`${LIEN} rounded-b-2xl`}>
            {tr("Documentation API")}<ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </Link>
        )}
      </Bloc>

      <AccountDeletionDialog />
    </Container>
  );
}
