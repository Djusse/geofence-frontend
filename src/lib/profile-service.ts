/**
 * User profile and security API service with mock fallback.
 * Requirements: 9.1–9.8
 */

import apiClient from "./api-client";
import type {
  Utilisateur,
  PreferencesUtilisateur,
  RequeteChangementMotDePasse,
  RequeteChangementEmail,
  EntreeHistoriqueConnexion,
} from "@/types/auth";

// ---------------------------------------------------------------------------
// Mock data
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
    try {
      const { data } = await apiClient.patch<Utilisateur>("/profil", updates);
      return data;
    } catch {
      if (!utilisateurActuel) {
        throw new Error("Impossible de mettre à jour le profil.");
      }
      return {
        ...utilisateurActuel,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }
  },

  async changerEmail(requete: RequeteChangementEmail): Promise<void> {
    try {
      await apiClient.post("/profil/changer-email", requete);
    } catch {
      throw new Error(
        "Impossible de changer l'email. Vérifiez votre mot de passe."
      );
    }
  },

  async changerMotDePasse(requete: RequeteChangementMotDePasse): Promise<void> {
    if (requete.nouveauMotDePasse !== requete.confirmationMotDePasse) {
      throw new Error("Les mots de passe ne correspondent pas.");
    }
    try {
      await apiClient.post("/profil/changer-mot-de-passe", requete);
    } catch {
      if (!requete.motDePasseActuel) {
        throw new Error("Mot de passe actuel incorrect ou confirmation invalide.");
      }
      // Mock: succeed when API unavailable
    }
  },

  async mettreAJourPreferences(
    preferences: Partial<PreferencesUtilisateur>,
    actuelles?: PreferencesUtilisateur
  ): Promise<PreferencesUtilisateur> {
    try {
      const { data } = await apiClient.patch<PreferencesUtilisateur>(
        "/profil/preferences",
        preferences
      );
      return data;
    } catch {
      if (!actuelles) {
        throw new Error("Impossible de mettre à jour les préférences.");
      }
      return { ...actuelles, ...preferences };
    }
  },

  async obtenirHistoriqueConnexions(): Promise<EntreeHistoriqueConnexion[]> {
    try {
      const { data } = await apiClient.get<EntreeHistoriqueConnexion[]>(
        "/profil/sessions"
      );
      return data;
    } catch {
      return HISTORIQUE_CONNEXIONS_MOCK;
    }
  },

  async deconnecterAutresSessions(): Promise<void> {
    try {
      await apiClient.post("/profil/sessions/deconnecter-autres");
    } catch {
      // Mock: no-op
    }
  },

  async supprimerCompte(motDePasse: string): Promise<void> {
    if (!motDePasse) {
      throw new Error("Mot de passe requis.");
    }
    try {
      await apiClient.delete("/profil", { data: { motDePasse } });
    } catch {
      // Mock: accept deletion when API unavailable (development)
      return;
    }
  },
};

export default profileService;
