"use client";

/** ProfilePhoto — la photo se change en cliquant dessus ou sur le bouton ; elle est recadrée en carré avant l'envoi. */

import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { MessageErreur } from "@/components/device-manager/shared";
import { tr } from "@/i18n/tr";
import { messageErreur } from "@/lib/device-manager-service";
import profileService from "@/lib/profile-service";
import { useAppDispatch } from "@/store";
import { mettreAJourUtilisateur } from "@/store/slices/authSlice";
import type { Utilisateur } from "@/types/auth";
import { UserAvatar } from "./UserAvatar";

const COTE = 512;

/** Carré centré de 512 px : l'envoi reste léger et les données cachées du fichier (lieu, appareil) disparaissent. */
async function recadrer(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier).catch(() => {
    throw new Error(tr("Ce fichier ne peut pas être lu comme une photo."));
  });
  const cote = Math.min(image.width, image.height);
  const toile = document.createElement("canvas");
  toile.width = toile.height = Math.min(cote, COTE);
  const dessin = toile.getContext("2d")!;
  dessin.fillStyle = "#ffffff";
  dessin.fillRect(0, 0, toile.width, toile.height);
  dessin.drawImage(image, (image.width - cote) / 2, (image.height - cote) / 2, cote, cote, 0, 0, toile.width, toile.height);
  image.close();
  return new Promise((ok, echec) => toile.toBlob((b) => (b ? ok(b) : echec(new Error())), "image/jpeg", 0.88));
}

export function ProfilePhoto({ utilisateur }: { utilisateur: Utilisateur }) {
  const dispatch = useAppDispatch();
  const champ = useRef<HTMLInputElement>(null);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);
  const libelle = utilisateur.photoUrl ? tr("Changer la photo") : tr("Ajouter une photo");

  async function executer(action: () => Promise<Utilisateur>) {
    setEnCours(true);
    setErreur(null);
    try {
      dispatch(mettreAJourUtilisateur(await action()));
    } catch (e) {
      setErreur(messageErreur(e, tr("La photo n'a pas pu être enregistrée. Réessayez.")));
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <input
        ref={champ}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={libelle}
        onChange={(e) => {
          const fichier = e.target.files?.[0];
          e.target.value = "";
          if (fichier) void executer(async () => profileService.changerPhoto(await recadrer(fichier)));
        }}
      />
      <button
        type="button"
        onClick={() => champ.current?.click()}
        disabled={enCours}
        aria-label={libelle}
        className="relative rounded-full focus-visible:ring-2 focus-visible:ring-[#f35704] focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <UserAvatar utilisateur={utilisateur} className="size-20" classeInitiales="bg-[#061939] text-2xl font-semibold text-white" />
        <span className="absolute -right-0.5 -bottom-0.5 flex size-7 items-center justify-center rounded-full border-2 border-white bg-[#061939] text-white">
          {enCours ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : <Camera className="size-3.5" aria-hidden />}
        </span>
      </button>
      {utilisateur.photoUrl && (
        <button
          type="button"
          disabled={enCours}
          onClick={() => void executer(profileService.supprimerPhoto)}
          className="text-xs text-muted-foreground underline-offset-2 hover:text-destructive hover:underline"
        >
          {tr("Retirer")}
        </button>
      )}
      {erreur && <div className="max-w-56"><MessageErreur>{erreur}</MessageErreur></div>}
    </div>
  );
}
