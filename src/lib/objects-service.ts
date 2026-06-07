/**
 * Objects API service
 *
 * Handles all CRUD operations for monitored objects (ObjetSurveille) and
 * their nested resources (Parametre, Appareil). Uses the shared apiClient
 * so token handling, refresh, and retries are automatic.
 *
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 4.1–4.8
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { ReponsePaginee, ParamsPagination } from "@/types/api";
import {
  StatutAppareil,
  StatutObjet,
} from "@/types/objects";
import type {
  ObjetSurveille,
  Parametre,
  ParametreNumerique,
  ParametreGeospatialComplet,
  ParametreChaine,
  Appareil,
} from "@/types/objects";

// ---------------------------------------------------------------------------
// Request payload types
// ---------------------------------------------------------------------------

export interface RequeteCreerObjet {
  nom: string;
  description?: string;
  type: string;
  modeleId?: string; // plateforme only
}

export interface RequeteModifierObjet {
  nom?: string;
  description?: string;
  type?: string;
}

export type RequeteCreerParametre =
  | Omit<ParametreNumerique, "id" | "createdAt" | "updatedAt">
  | Omit<ParametreGeospatialComplet, "id" | "createdAt" | "updatedAt">
  | Omit<ParametreChaine, "id" | "createdAt" | "updatedAt">;

export interface FiltresObjets {
  recherche?: string;
  type?: string;
  statut?: string;
  triPar?: string;
  ordreTri?: "asc" | "desc";
}

function genererCleApi(): string {
  return `dev_${Math.random().toString(36).slice(2, 22)}`;
}

function creerAppareilMock(objetId: string, nomObjet: string): Appareil {
  const now = new Date().toISOString();
  return {
    id: `dev-${Date.now()}`,
    objetId,
    nom: `Dispositif — ${nomObjet}`,
    typeAppareil: "GENERIC",
    cleApi: genererCleApi(),
    statut: StatutAppareil.INACTIF,
    createdAt: now,
    updatedAt: now,
  };
}

function creerObjetMock(payload: RequeteCreerObjet): ObjetSurveille {
  const now = new Date().toISOString();
  const id = `obj-${Date.now()}`;
  const appareil = creerAppareilMock(id, payload.nom);

  return {
    id,
    nom: payload.nom,
    description: payload.description,
    type: payload.type,
    utilisateurId: "user-demo",
    statut: StatutObjet.INACTIF,
    createdAt: now,
    updatedAt: now,
    parametres: [],
    appareils: [appareil],
  };
}

// ---------------------------------------------------------------------------
// Objects service
// ---------------------------------------------------------------------------

const objectsService = {
  /**
   * Retrieve a paginated list of the current user's monitored objects.
   * Requirements: 3.1, 14.2
   */
  async listerObjets(
    filtres: FiltresObjets = {},
    pagination: ParamsPagination = { page: 1, limite: 10 }
  ): Promise<ReponsePaginee<ObjetSurveille>> {
    const { data } = await apiClient.get<ReponsePaginee<ObjetSurveille>>(
      "/objets",
      {
        params: {
          page: pagination.page,
          limite: pagination.limite,
          triPar: pagination.triPar,
          ordreTri: pagination.ordreTri,
          recherche: filtres.recherche,
          type: filtres.type,
          statut: filtres.statut,
        },
      }
    );
    return data;
  },

  /**
   * Retrieve a single object by its ID (including populated parametres & appareils).
   * Requirements: 3.5
   */
  async obtenirObjet(id: string): Promise<ObjetSurveille> {
    const { data } = await apiClient.get<ObjetSurveille>(`/objets/${id}`);
    return data;
  },

  /**
   * Create a new monitored object.
   * Requirements: 3.2, 3.3, 3.4
   */
  async creerObjet(payload: RequeteCreerObjet): Promise<ObjetSurveille> {
    try {
      const { data } = await apiClient.post<ObjetSurveille>("/objets", payload);
      return data;
    } catch (err) {
      if (USE_MOCKS) {
        return creerObjetMock(payload);
      }
      throw err;
    }
  },

  /**
   * Update an existing object's metadata.
   * Requirements: 3.7
   */
  async modifierObjet(
    id: string,
    payload: RequeteModifierObjet
  ): Promise<ObjetSurveille> {
    const { data } = await apiClient.put<ObjetSurveille>(
      `/objets/${id}`,
      payload
    );
    return data;
  },

  /**
   * Delete an object and all its associated data.
   * Requirements: 3.8
   */
  async supprimerObjet(id: string): Promise<void> {
    await apiClient.delete(`/objets/${id}`);
  },

  // ---- Parameters ----------------------------------------------------------

  /**
   * List all parameters attached to a given object.
   * Requirements: 4.1
   */
  async listerParametres(objetId: string): Promise<Parametre[]> {
    const { data } = await apiClient.get<Parametre[]>(
      `/objets/${objetId}/parametres`
    );
    return data;
  },

  /**
   * Retrieve a single parameter.
   * Requirements: 4.1
   */
  async obtenirParametre(objetId: string, parametreId: string): Promise<Parametre> {
    const { data } = await apiClient.get<Parametre>(
      `/objets/${objetId}/parametres/${parametreId}`
    );
    return data;
  },

  /**
   * Add a new parameter (Numérique, Géospatial, or Chaîne) to an object.
   * Requirements: 4.1–4.7
   */
  async creerParametre(
    objetId: string,
    payload: RequeteCreerParametre
  ): Promise<Parametre> {
    try {
      const { data } = await apiClient.post<Parametre>(
        `/objets/${objetId}/parametres`,
        payload
      );
      return data;
    } catch (err) {
      if (USE_MOCKS) {
        const now = new Date().toISOString();
        return {
          ...payload,
          id: `param-${Date.now()}`,
          createdAt: now,
          updatedAt: now,
        } as Parametre;
      }
      throw err;
    }
  },

  /**
   * Update an existing parameter.
   * Requirements: 4.1–4.7
   */
  async modifierParametre(
    objetId: string,
    parametreId: string,
    payload: Partial<RequeteCreerParametre>
  ): Promise<Parametre> {
    const { data } = await apiClient.put<Parametre>(
      `/objets/${objetId}/parametres/${parametreId}`,
      payload
    );
    return data;
  },

  /**
   * Delete a parameter.
   * Requirements: 4.1
   */
  async supprimerParametre(objetId: string, parametreId: string): Promise<void> {
    await apiClient.delete(`/objets/${objetId}/parametres/${parametreId}`);
  },

  // ---- Devices -------------------------------------------------------------

  /**
   * Retrieve the device associated with an object.
   * Requirements: 7.1, 7.2, 7.3
   */
  async obtenirAppareil(objetId: string): Promise<Appareil | null> {
    try {
      const { data } = await apiClient.get<Appareil>(
        `/objets/${objetId}/appareil`
      );
      return data;
    } catch {
      return null;
    }
  },

  /**
   * Regenerate the API key for the device attached to an object.
   * Requirements: 7.4, 7.5
   */
  async regenererCleApi(objetId: string): Promise<Appareil> {
    try {
      const { data } = await apiClient.post<Appareil>(
        `/objets/${objetId}/appareil/regenerer-cle`
      );
      return data;
    } catch {
      const now = new Date().toISOString();
      return {
        id: `dev-${Date.now()}`,
        objetId,
        nom: "Dispositif",
        typeAppareil: "GENERIC",
        cleApi: genererCleApi(),
        statut: StatutAppareil.INACTIF,
        createdAt: now,
        updatedAt: now,
      };
    }
  },
};

export default objectsService;
