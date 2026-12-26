/** Gestionnaire de capteurs : connecteurs, modèles et stock (superAdmin), activation (clients). */

import { tr } from "@/i18n/tr";
import type { Appareil } from "@/types/objects";
import apiClient, { USE_MOCKS } from "./api-client";

export type TypeAuthentification =
  | "NONE" | "HEADER_KEY" | "QUERY_KEY" | "BEARER" | "BASIC" | "LOGIN" | "OAUTH2";
export type TypeMesure = "NUMERIC" | "STRING" | "GEOSPATIAL";
export type StatutCapteur =
  | "stock" | "en_attente" | "actif" | "silencieux" | "erreur" | "desactive";

export interface AuthentificationConnecteur {
  type: TypeAuthentification;
  nom?: string | null;
  /** Envoyé seulement ; absent, le secret enregistré est conservé. */
  secret?: string | null;
  secretDefini?: boolean | null;
  cheminConnexion?: string | null;
  champIdentifiant?: string | null;
  champSecret?: string | null;
  cheminJeton?: string | null;
  enTeteJeton?: string | null;
}

export interface ReglagesConnecteur {
  adresseListe?: string | null;
  cheminListe?: string | null;
  cheminIdentifiant?: string | null;
  cheminNom?: string | null;
  adresseMesures?: string | null;
  cheminReleves?: string | null;
  cheminCapteurReleve?: string | null;
  cheminDate?: string | null;
  fuseau?: string | null;
}

export interface Connecteur {
  id?: string;
  nom: string;
  mode: "PULL" | "PUSH";
  urlBase?: string | null;
  reglages: ReglagesConnecteur;
  authentification: AuthentificationConnecteur;
  intervalleSecondes: number;
  actif: boolean;
  cheminReception?: string;
  derniereLecture?: string | null;
  derniereErreur?: string | null;
}

export interface MesureModele {
  cle?: string | null;
  nom: string;
  type: TypeMesure;
  unite?: string | null;
  chemin: string;
  cheminLongitude?: string | null;
  facteur?: number | null;
  decalage?: number | null;
}

export interface ModeleCapteur {
  id?: string;
  connecteurId: string;
  nom: string;
  fabricant?: string | null;
  mesures: MesureModele[];
  cheminBatterie?: string | null;
  nombreCapteurs?: number;
}

export interface CapteurDistant {
  identifiant: string;
  nom?: string | null;
  dejaImporte: boolean;
}

export interface ResultatEssai {
  ok: boolean;
  erreur?: string | null;
  dureeMs?: number | null;
  reponse?: string | null;
  champs: { chemin: string; valeur: unknown }[];
  listes: string[];
  capteurs: CapteurDistant[];
  mesures: Record<string, unknown>;
  dateMesure?: string | null;
  batterie?: number | null;
  nombreReleves?: number | null;
}

export interface CapteurEnStock {
  id: string;
  modeleId: string;
  modele: string;
  connecteur: string;
  identifiant: string;
  nom?: string | null;
  codeActivation: string;
  statut: StatutCapteur;
  actif: boolean;
  objet?: string | null;
  plateforme?: string | null;
  activeLe?: string | null;
  dernierContact?: string | null;
  batterie?: number | null;
  erreur?: string | null;
}

export interface EtatCapteur {
  associe: boolean;
  modele?: string | null;
  fabricant?: string | null;
  codeActivation?: string | null;
  statut?: StatutCapteur | null;
  dernierContact?: string | null;
  batterie?: number | null;
  frequenceSecondes?: number | null;
  mesures: string[];
  mesuresNonEnregistrees: string[];
}

export interface ResultatActivation {
  appareil: Appareil;
  modele: string;
  parametresCrees: string[];
  mesuresNonCreees: string[];
}

export interface FiltreCapteurs {
  modele?: string;
  statut?: string;
  recherche?: string;
  page?: number;
  limite?: number;
}

const BASE = "/admin/capteurs";

const deviceManagerService = {
  async connecteurs(): Promise<Connecteur[]> {
    if (USE_MOCKS) return [];
    return (await apiClient.get<Connecteur[]>(`${BASE}/connecteurs`)).data;
  },

  async enregistrerConnecteur(connecteur: Connecteur): Promise<Connecteur> {
    const { data } = connecteur.id
      ? await apiClient.put<Connecteur>(`${BASE}/connecteurs/${connecteur.id}`, connecteur)
      : await apiClient.post<Connecteur>(`${BASE}/connecteurs`, connecteur);
    return data;
  },

  async supprimerConnecteur(id: string): Promise<void> {
    await apiClient.delete(`${BASE}/connecteurs/${id}`);
  },

  async essayer(demande: {
    connecteurId?: string;
    connecteur: Connecteur;
    cible: "liste" | "mesures";
    identifiant?: string;
    exemple?: string;
    mesures?: MesureModele[];
    cheminBatterie?: string;
  }): Promise<ResultatEssai> {
    return (await apiClient.post<ResultatEssai>(`${BASE}/connecteurs/essai`, demande)).data;
  },

  async lireMaintenant(id: string): Promise<Connecteur> {
    return (await apiClient.post<Connecteur>(`${BASE}/connecteurs/${id}/lecture`)).data;
  },

  async renouvelerReception(id: string): Promise<Connecteur> {
    return (await apiClient.post<Connecteur>(`${BASE}/connecteurs/${id}/renouveler-reception`)).data;
  },

  async capteursDistants(id: string): Promise<CapteurDistant[]> {
    return (await apiClient.get<CapteurDistant[]>(`${BASE}/connecteurs/${id}/capteurs-distants`)).data;
  },

  async installerDemonstration(): Promise<void> {
    await apiClient.post(`${BASE}/demonstration`);
  },

  async modeles(): Promise<ModeleCapteur[]> {
    if (USE_MOCKS) return [];
    return (await apiClient.get<ModeleCapteur[]>(`${BASE}/modeles`)).data;
  },

  async enregistrerModele(modele: ModeleCapteur): Promise<ModeleCapteur> {
    const { data } = modele.id
      ? await apiClient.put<ModeleCapteur>(`${BASE}/modeles/${modele.id}`, modele)
      : await apiClient.post<ModeleCapteur>(`${BASE}/modeles`, modele);
    return data;
  },

  async supprimerModele(id: string): Promise<void> {
    await apiClient.delete(`${BASE}/modeles/${id}`);
  },

  async capteurs(filtre: FiltreCapteurs): Promise<{ elements: CapteurEnStock[]; total: number; totalPages: number }> {
    if (USE_MOCKS) return { elements: [], total: 0, totalPages: 0 };
    return (await apiClient.get(BASE, { params: filtre })).data;
  },

  async importer(modeleId: string, capteurs: { identifiant: string; nom?: string | null }[]): Promise<{ ajoutes: number; ignores: string[] }> {
    return (await apiClient.post(`${BASE}/import`, { modeleId, capteurs })).data;
  },

  async modifierCapteur(id: string, modification: { nom?: string; actif?: boolean }): Promise<void> {
    await apiClient.patch(`${BASE}/${id}`, modification);
  },

  async libererCapteur(id: string): Promise<void> {
    await apiClient.post(`${BASE}/${id}/liberer`);
  },

  async supprimerCapteur(id: string): Promise<void> {
    await apiClient.delete(`${BASE}/${id}`);
  },

  // --- Côté client ---------------------------------------------------------

  async activer(objetId: string, codeActivation: string): Promise<ResultatActivation> {
    return (await apiClient.post<ResultatActivation>(`/objets/${objetId}/appareil/activer`, { codeActivation })).data;
  },

  async etat(objetId: string): Promise<EtatCapteur> {
    if (USE_MOCKS) return { associe: false, mesures: [], mesuresNonEnregistrees: [] };
    return (await apiClient.get<EtatCapteur>(`/objets/${objetId}/appareil/capteur`)).data;
  },
};

/** Message renvoyé par l'API, déjà traduit, sinon un texte de repli. */
/** Message du serveur (`ApiError` de `api-client`), sinon le texte de repli. */
export function messageErreur(err: unknown, repli = tr("L'opération a échoué. Réessayez.")): string {
  return (err instanceof Error && "status" in err && err.message) || repli;
}

export function libelleStatutCapteur(statut: StatutCapteur): string {
  switch (statut) {
    case "stock": return tr("En stock");
    case "en_attente": return tr("En attente de mesures");
    case "actif": return tr("Actif");
    case "silencieux": return tr("Silencieux");
    case "erreur": return tr("Problème de lecture");
    case "desactive": return tr("Désactivé");
  }
}

/** Fichier des capteurs importés, une ligne par capteur : `identifiant;nom` (nom facultatif). */
export function lireListeCapteurs(texte: string): { identifiant: string; nom?: string }[] {
  const vus = new Set<string>();
  return texte.split(/\r?\n/).flatMap((ligne) => {
    const [identifiant = "", nom = ""] = ligne.split(/[;,\t]/).map((c) => c.trim().replace(/^"|"$/g, ""));
    if (!identifiant || vus.has(identifiant)) return [];
    vus.add(identifiant);
    return [{ identifiant, nom: nom || undefined }];
  });
}

/** Protège une cellule CSV, y compris contre l'exécution de formules dans un tableur. */
export function celluleCsv(valeur: string | null | undefined): string {
  const texte = valeur ?? "";
  const sure = /^[=+\-@\t]/.test(texte) ? `'${texte}` : texte;
  return `"${sure.replace(/"/g, '""')}"`;
}

export default deviceManagerService;
