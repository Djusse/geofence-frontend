"use client";

/** ProfileIdentity — nom, e-mail et mot de passe : une ligne chacun, le formulaire s'ouvre à la demande. */

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Message, MessageErreur } from "@/components/device-manager/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { tr } from "@/i18n/tr";
import { messageErreur } from "@/lib/device-manager-service";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";
import { Bloc, BoutonModifier, Ligne } from "./rows";

type Champ = "nom" | "email" | "mdp";

export function ProfileIdentity() {
  const { utilisateur } = useAuth();
  const dispatch = useAppDispatch();
  const [ouvert, setOuvert] = useState<Champ | null>(null);
  const [succes, setSucces] = useState<string | null>(null);
  if (!utilisateur) return null;

  const ouvrir = (champ: Champ) => () => { setSucces(null); setOuvert(champ); };
  const fini = (message: string) => { setSucces(message); setOuvert(null); };
  const fermer = () => setOuvert(null);

  return (
    <div className="space-y-3">
      <Bloc titre={tr("Informations")}>
        <Ligne titre={tr("Nom")} detail={ouvert !== "nom" && `${utilisateur.prenom} ${utilisateur.nom}`}
          action={ouvert !== "nom" && <BoutonModifier quoi={tr("Nom")} onClick={ouvrir("nom")} />}>
          {ouvert === "nom" && (
            <Formulaire onAnnuler={fermer} onEnvoyer={async (v) => {
              dispatch(mettreAJourUtilisateur(await profileService.mettreAJourProfil({ prenom: v.prenom.trim(), nom: v.nom.trim() }, utilisateur)));
              fini(tr("Votre nom a été modifié."));
            }}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Saisie nom="prenom" libelle={tr("Prénom")} valeur={utilisateur.prenom} autoComplete="given-name" autoFocus />
                <Saisie nom="nom" libelle={tr("Nom")} valeur={utilisateur.nom} autoComplete="family-name" />
              </div>
            </Formulaire>
          )}
        </Ligne>

        <Ligne titre={tr("E-mail de connexion")} detail={utilisateur.email}
          action={ouvert !== "email" && <BoutonModifier quoi={tr("E-mail de connexion")} onClick={ouvrir("email")} />}>
          {ouvert === "email" && (
            <Formulaire onAnnuler={fermer} onEnvoyer={async (v) => {
              const email = v.email.trim().toLowerCase();
              await profileService.changerEmail({ nouvelEmail: email, motDePasse: v.motDePasse });
              dispatch(mettreAJourUtilisateur({ ...utilisateur, email }));
              fini(tr("Votre e-mail a été modifié. Utilisez-le à votre prochaine connexion."));
            }}>
              <Saisie nom="email" type="email" libelle={tr("Nouvel e-mail")} autoComplete="email" autoFocus />
              <Saisie nom="motDePasse" type="password" libelle={tr("Mot de passe actuel")} autoComplete="current-password" />
            </Formulaire>
          )}
        </Ligne>

        <Ligne titre={tr("Mot de passe")} detail={ouvert !== "mdp" && "••••••••"}
          action={ouvert !== "mdp" && <BoutonModifier quoi={tr("Mot de passe")} onClick={ouvrir("mdp")} />}>
          {ouvert === "mdp" && (
            <Formulaire onAnnuler={fermer} onEnvoyer={async (v) => {
              if (v.nouveau.length < 8) throw new Error(tr("Le nouveau mot de passe doit contenir au moins 8 caractères."));
              await profileService.changerMotDePasse({
                motDePasseActuel: v.actuel, nouveauMotDePasse: v.nouveau, confirmationMotDePasse: v.confirmation,
              });
              fini(tr("Votre mot de passe a été modifié."));
            }}>
              <Saisie nom="actuel" type="password" libelle={tr("Mot de passe actuel")} autoComplete="current-password" autoFocus />
              <div className="grid gap-3 sm:grid-cols-2">
                <Saisie nom="nouveau" type="password" libelle={tr("Nouveau mot de passe")} autoComplete="new-password" aide={tr("8 caractères minimum")} />
                <Saisie nom="confirmation" type="password" libelle={tr("Confirmez-le")} autoComplete="new-password" />
              </div>
            </Formulaire>
          )}
        </Ligne>
      </Bloc>
      {succes && <Message>{succes}</Message>}
    </div>
  );
}

/** Formulaire en ligne ; `onEnvoyer` lève une erreur en cas d'échec, affichée sous les champs. */
function Formulaire({ children, onEnvoyer, onAnnuler }: {
  children: ReactNode;
  onEnvoyer: (valeurs: Record<string, string>) => Promise<void>;
  onAnnuler: () => void;
}) {
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const valeurs = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)]));
    setEnCours(true);
    setErreur(null);
    try {
      await onEnvoyer(valeurs);
    } catch (err) {
      setErreur(messageErreur(err, tr("La modification a échoué. Réessayez.")));
      setEnCours(false);
    }
  }

  return (
    <form onSubmit={(e) => void envoyer(e)} className="mt-3 max-w-lg space-y-3 pb-1">
      {children}
      {erreur && <MessageErreur>{erreur}</MessageErreur>}
      <div className="flex gap-2 pt-1">
        <Button type="submit" disabled={enCours}>
          {enCours && <Loader2 className="animate-spin" aria-hidden />}{tr("Enregistrer")}
        </Button>
        <Button type="button" variant="ghost" onClick={onAnnuler} disabled={enCours}>{tr("Annuler")}</Button>
      </div>
    </form>
  );
}

function Saisie({ nom, libelle, valeur, aide, ...props }: {
  nom: string; libelle: string; valeur?: string; aide?: string;
} & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={`profil-${nom}`}>{libelle}</Label>
      <Input id={`profil-${nom}`} name={nom} defaultValue={valeur} required className="h-10" {...props} />
      {aide && <p className="text-xs text-muted-foreground">{aide}</p>}
    </div>
  );
}
