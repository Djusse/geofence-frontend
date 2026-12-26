/**
 * Comptes de test locaux — utilisables sans backend connecté.
 * Identifiants affichés sur la page /login pour valider les interfaces par rôle.
 */

import {
  RoleUtilisateur,
  type IdentifiantsConnexion,
  type ReponseAuthentification,
  type Utilisateur,
} from "@/types/auth";

export interface CompteTest {
  id: string;
  label: string;
  description: string;
  credentials: IdentifiantsConnexion;
  utilisateur: Utilisateur;
}

const PREFERENCES_DEFAUT: Utilisateur["preferences"] = {
  langue: "fr",
  fuseauHoraire: "Europe/Paris",
  notificationsEmail: true,
  resumeJournalier: false,
  theme: "auto",
};

export const COMPTES_TEST: CompteTest[] = [
  {
    id: "particulier",
    label: "Particulier",
    description: "Objets, alertes, abonnement et profil",
    credentials: {
      email: "particulier@test.geofence.io",
      motDePasse: "Test1234!",
    },
    utilisateur: {
      id: "user-test-particulier",
      email: "particulier@test.geofence.io",
      prenom: "Jean",
      nom: "Dupont",
      role: RoleUtilisateur.PARTICULIER,
      preferences: PREFERENCES_DEFAUT,
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
  },
  {
    id: "plateforme",
    label: "Plateforme",
    description: "Templates, webhook, clés API et statistiques",
    credentials: {
      email: "plateforme@test.geofence.io",
      motDePasse: "Test1234!",
    },
    utilisateur: {
      id: "user-test-plateforme",
      email: "plateforme@test.geofence.io",
      prenom: "Marie",
      nom: "Martin",
      role: RoleUtilisateur.PLATEFORME_ADMIN,
      plateformeId: "org-demo-1",
      preferences: { ...PREFERENCES_DEFAUT, resumeJournalier: true },
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
  },
  {
    id: "superadmin",
    label: "Super Admin",
    description: "Gestion globale, plateformes, plans et statistiques",
    credentials: {
      email: "superadmin@test.geofence.io",
      motDePasse: "Test1234!",
    },
    utilisateur: {
      id: "user-test-superadmin",
      email: "superadmin@test.geofence.io",
      prenom: "Admin",
      nom: "Yowfencer",
      role: RoleUtilisateur.SUPERADMIN,
      preferences: { ...PREFERENCES_DEFAUT },
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
  },
];

const TEST_TOKEN_SUFFIX = "test-signature";
const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function base64UrlEncode(value: string): string {
  return btoa(value).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function creerTokenTest(utilisateur: Utilisateur): string {
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      id: utilisateur.id,
      sub: utilisateur.id,
      email: utilisateur.email,
      prenom: utilisateur.prenom,
      nom: utilisateur.nom,
      role: utilisateur.role,
      plateformeId: utilisateur.plateformeId,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS,
    })
  );
  return `${header}.${payload}.${TEST_TOKEN_SUFFIX}`;
}

export function estTokenTest(token: string): boolean {
  return token.endsWith(`.${TEST_TOKEN_SUFFIX}`);
}

export function authenticateTestAccount(
  credentials: IdentifiantsConnexion
): ReponseAuthentification | null {
  const compte = COMPTES_TEST.find(
    (c) =>
      c.credentials.email.toLowerCase() === credentials.email.trim().toLowerCase() &&
      c.credentials.motDePasse === credentials.motDePasse
  );

  if (!compte) return null;

  const token = creerTokenTest(compte.utilisateur);
  return {
    utilisateur: compte.utilisateur,
    token,
    tokenExpireAt: new Date(Date.now() + TOKEN_TTL_SECONDS * 1000).toISOString(),
  };
}

export function getTestUserFromToken(token: string): Utilisateur | null {
  if (!estTokenTest(token)) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(payload)) as { id?: string };
    if (typeof decoded.id !== "string") return null;

    return COMPTES_TEST.find((c) => c.utilisateur.id === decoded.id)?.utilisateur ?? null;
  } catch {
    return null;
  }
}
