/**
 * User profile and security API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Requirements: 9.1–9.8
 */

import { tr } from "@/i18n/tr";
import apiClient, { USE_MOCKS } from "./api-client";
import type {
  Utilisateur,
  PreferencesUtilisateur,
  RequeteChangementMotDePasse,
  RequeteChangementEmail,
  EntreeHistoriqueConnexion,
} from "@/types/auth";

// ---------------------------------------------------------------------------
// Mock data (USE_MOCKS only)
// ---------------------------------------------------------------------------

export const HISTORIQUE_CONNEXIONS_MOCK: EntreeHistoriqueConnexion[] = [
  {
    id: "sess-1",
    utilisateurId: "user-demo",
    appareil: "Chrome 124 — Linux",
    adresseIp: "192.168.1.42",
    localisationApproximative: "Paris, France",
    connectedAt: new Date().toISOString(),
    estSessionActive: true,
  },
  {
    id: "sess-2",
    utilisateurId: "user-demo",
    appareil: "Safari 17 — iPhone",
    adresseIp: "82.64.xxx.xxx",
    localisationApproximative: "Lyon, France",
    connectedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    estSessionActive: false,
  },
  {
    id: "sess-3",
    utilisateurId: "user-demo",
    appareil: "Firefox 125 — Windows",
    adresseIp: "91.168.xxx.xxx",
    localisationApproximative: "Marseille, France",
    connectedAt: new Date(Date.now() - 7 * 86400_000).toISOString(),
    estSessionActive: false,
  },
];

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

const profileService = {
  async mettreAJourProfil(
    updates: { prenom?: string; nom?: string },
    utilisateurActuel?: Utilisateur | null
  ): Promise<Utilisateur> {
    if (USE_MOCKS) {
      if (!utilisateurActuel) {
        throw new Error("Impossible de mettre à jour le profil.");
      }
      return {
        ...utilisateurActuel,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }
    const { data } = await apiClient.patch<Utilisateur>("/profil", updates);
    return data;
  },

  async changerPhoto(photo: Blob): Promise<Utilisateur> {
    const formulaire = new FormData();
    formulaire.append("file", photo, "photo.jpg");
    const { data } = await apiClient.post<Utilisateur>("/profil/photo", formulaire, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  async supprimerPhoto(): Promise<Utilisateur> {
    const { data } = await apiClient.delete<Utilisateur>("/profil/photo");
    return data;
  },

  async changerEmail(requete: RequeteChangementEmail): Promise<void> {
    await apiClient.post("/profil/changer-email", requete);
  },

  async changerMotDePasse(requete: RequeteChangementMotDePasse): Promise<void> {
    if (requete.nouveauMotDePasse !== requete.confirmationMotDePasse) {
      throw new Error(tr("Les mots de passe ne correspondent pas."));
    }
    if (USE_MOCKS) {
      return;
    }
    await apiClient.post("/profil/changer-mot-de-passe", requete);
  },

  async mettreAJourPreferences(
    preferences: Partial<PreferencesUtilisateur>,
    actuelles?: PreferencesUtilisateur
  ): Promise<PreferencesUtilisateur> {
    if (USE_MOCKS) {
      if (!actuelles) {
        throw new Error("Impossible de mettre à jour les préférences.");
      }
      return { ...actuelles, ...preferences };
    }
    const { data } = await apiClient.patch<PreferencesUtilisateur>(
      "/profil/preferences",
      preferences
    );
    return data;
  },

  async obtenirHistoriqueConnexions(): Promise<EntreeHistoriqueConnexion[]> {
    if (USE_MOCKS) return [...HISTORIQUE_CONNEXIONS_MOCK];
    const { data } = await apiClient.get<EntreeHistoriqueConnexion[]>(
      "/profil/sessions"
    );
    return data;
  },

  async deconnecterAutresSessions(): Promise<void> {
    if (USE_MOCKS) return;
    await apiClient.post("/profil/sessions/deconnecter-autres");
  },

  async supprimerCompte(motDePasse: string): Promise<void> {
    if (!motDePasse) {
      throw new Error(tr("Mot de passe requis."));
    }
    if (USE_MOCKS) return;
    await apiClient.delete("/profil", { data: { motDePasse } });
  },
};

export default profileService;
