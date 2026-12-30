/**
 * Authentication and authorization types
 * Requirements: 1.1, 1.2, 1.3, 1.4, 1.5
 */

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

/** The three roles supported by the platform (in French as per spec). */
export enum RoleUtilisateur {
  SUPERADMIN = "SUPERADMIN",
  PLATEFORME_ADMIN = "PLATEFORME_ADMIN",
  PARTICULIER = "PARTICULIER",
}

// ---------------------------------------------------------------------------
// User
// ---------------------------------------------------------------------------

export interface PreferencesUtilisateur {
  langue: string;
  fuseauHoraire: string;
  notificationsEmail: boolean;
  resumeJournalier: boolean;
  theme: "clair" | "sombre" | "auto";
}

export interface Utilisateur {
  id: string;
  email: string;
  prenom: string;
  nom: string;
  role: RoleUtilisateur;
  plateformeId?: string;
  preferences: PreferencesUtilisateur;
  createdAt: string;
  updatedAt: string;
  dernierConnexionAt?: string;
  /** Chemin de la photo de profil sur le serveur ; absent s'il n'y en a pas. */
  photoUrl?: string | null;
}

// ---------------------------------------------------------------------------
// Auth state
// ---------------------------------------------------------------------------

export interface EtatAuthentification {
  utilisateur: Utilisateur | null;
  token: string | null;
  estAuthentifie: boolean;
  estEnChargement: boolean;
  erreur: string | null;
}

// ---------------------------------------------------------------------------
// Credentials / requests
// ---------------------------------------------------------------------------

export interface IdentifiantsConnexion {
  email: string;
  motDePasse: string;
  seRappelerDeMoi?: boolean;
}

export interface ReponseAuthentification {
  utilisateur: Utilisateur;
  token: string;
  tokenExpireAt: string;
}

export interface RequeteChangementMotDePasse {
  motDePasseActuel: string;
  nouveauMotDePasse: string;
  confirmationMotDePasse: string;
}

export interface RequeteChangementEmail {
  nouvelEmail: string;
  motDePasse: string;
}

export interface RequeteInscriptionParticulier {
  prenom: string;
  nom: string;
  email: string;
  motDePasse: string;
  confirmationMotDePasse: string;
  acceptationCGU: boolean;
  planId: string;
}

export interface RequeteInscriptionPlateforme {
  nomPlateforme: string;
  secteurActivite: string;
  prenomAdmin: string;
  nomAdmin: string;
  email: string;
  motDePasse: string;
  confirmationMotDePasse: string;
  acceptationCGU: boolean;
  planId: string;
}

// ---------------------------------------------------------------------------
// Email verification
// ---------------------------------------------------------------------------

export interface ReponseVerificationEmail {
  message: string;
  emailVerifie?: boolean;
}

export interface RequeteRenvoiVerification {
  email: string;
}

// ---------------------------------------------------------------------------
// Session / security
// ---------------------------------------------------------------------------

export interface EntreeHistoriqueConnexion {
  id: string;
  utilisateurId: string;
  appareil: string;
  adresseIp: string;
  localisationApproximative?: string;
  connectedAt: string;
  estSessionActive: boolean;
}
