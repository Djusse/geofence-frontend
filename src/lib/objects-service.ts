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
import {
  TRANSMISSION_INTERVAL_DEFAULT_SECONDS,
  normalizeDeviceKind,
  normalizeTransmissionIntervalSeconds,
} from "./device-profiles";
import type { ReponsePaginee, ParamsPagination } from "@/types/api";
import { DeviceKind, StatutAppareil, StatutObjet, TypeParametre } from "@/types/objects";
import type {
  ObjetSurveille,
  Parametre,
  ParametreNumerique,
  ParametreGeospatialComplet,
  ParametreChaine,
  Appareil,
} from "@/types/objects";

// ---------------------------------------------------------------------------
// Backend to Frontend type mapping
// ---------------------------------------------------------------------------

/**
 * Maps backend parameter type names to frontend enum values.
 * Backend uses: NUMERIC, STRING, GEOSPATIAL
 * Frontend uses: NUMERIQUE, CHAINE, GEOSPATIAL
 */
function mapBackendTypeToFrontend(backendType: string): TypeParametre {
  switch (backendType) {
    case "NUMERIC":
      return TypeParametre.NUMERIQUE;
    case "STRING":
      return TypeParametre.CHAINE;
    case "GEOSPATIAL":
      return TypeParametre.GEOSPATIAL;
    default:
      console.warn(
        `Unknown backend parameter type: ${backendType}, defaulting to NUMERIQUE`,
      );
      return TypeParametre.NUMERIQUE;
  }
}

/**
 * Maps frontend parameter type enum to backend string values.
 * Frontend uses: NUMERIQUE, CHAINE, GEOSPATIAL
 * Backend uses: NUMERIC, STRING, GEOSPATIAL
 */
function mapFrontendTypeToBackend(frontendType: TypeParametre): string {
  switch (frontendType) {
    case TypeParametre.NUMERIQUE:
      return "NUMERIC";
    case TypeParametre.CHAINE:
      return "STRING";
    case TypeParametre.GEOSPATIAL:
      return "GEOSPATIAL";
  }
}

/** Paramètre brut renvoyé par l'API : `type` y vaut NUMERIC, STRING ou GEOSPATIAL. */
type ParametreBackend = Omit<Parametre, "type"> & { type: string };

/**
 * Maps a parameter response from the backend, converting the type field.
 */
function mapParameterFromBackend(param: ParametreBackend): Parametre {
  return {
    ...param,
    type: mapBackendTypeToFrontend(param.type),
    // ParametreV1 (résumé objet) n'inclut pas estActif — actif par défaut.
    estActif: param.estActif !== false,
  } as Parametre;
}

/**
 * Maps a parameter payload to send to the backend, converting the type field.
 */
function mapParameterToBackend<T extends { type?: TypeParametre }>(
  param: T,
): Omit<T, "type"> & { type?: string } {
  // Don't map if type is not present (Partial update)
  if (!param.type) {
    return param;
  }
  return {
    ...param,
    type: mapFrontendTypeToBackend(param.type),
  };
}

// ---------------------------------------------------------------------------
// Request payload types
// ---------------------------------------------------------------------------

export interface RequeteCreerObjet {
  nom: string;
  description?: string;
  type: string;
  modeleId?: string; // plateforme only
  typeAppareil?: "mobile_app" | "hardware_sensor";
  transmissionIntervalSeconds?: number;
  cleActivation?: string;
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

/**
 * L8.4 — Pairing token backing the mobile QR code.
 *
 * The QR no longer carries the configuration inline: it only encodes
 * {@link urlConfiguration}, a short public URL. The phone fetches the complete
 * payload (mappings + imposed interval) from the server, so nothing can be lost
 * to QR density again. `jeton` is returned exactly once — the server stores only
 * its digest — hence the QR must be (re)generated from this console.
 */
export interface JetonConfigMobile {
  id: string;
  objetId: string;
  appareilId: string;
  /** Raw secret, returned once and never persisted in clear. */
  jeton: string;
  /** Short URL to encode in the QR image. */
  urlConfiguration: string;
  expireLe: string;
  creeLe: string;
}

/**
 * Normalise le `typeAppareil` renvoyé par le backend vers un `DeviceKind` connu.
 * Tolère les anciens libellés (`GENERIC`, `gps_temp_combo`, …) et l'absence du
 * champ : le profil retenu est alors celui de l'application mobile.
 */
function mapAppareilFromBackend(appareil: Appareil): Appareil {
  return {
    ...appareil,
    typeAppareil: normalizeDeviceKind(appareil?.typeAppareil),
    // L6 : l'intervalle est une propriété du dispositif, imposée par le serveur.
    // On ne l'invente jamais côté client : on normalise seulement les réponses
    // anciennes ou partielles vers une valeur bornée.
    transmissionIntervalSeconds: normalizeTransmissionIntervalSeconds(
      appareil?.transmissionIntervalSeconds,
    ),
  };
}

/**
 * Décision A6 : un objet porte un seul et unique dispositif.
 *
 * Le backend garantit déjà la règle (index unique `uq_devices_one_per_object`
 * + `DEVICE_ALREADY_ASSOCIATED`). Ce garde-fou côté client empêche l'UI
 * d'exposer un état incohérent si une réponse ancienne ou composite contient
 * plusieurs appareils : on ne conserve que le premier.
 */
function normalizeAppareils(appareils?: Appareil[] | null): Appareil[] | undefined {
  if (!Array.isArray(appareils) || appareils.length === 0) {
    return appareils ?? undefined;
  }
  return [mapAppareilFromBackend(appareils[0])];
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
    typeAppareil: DeviceKind.MOBILE_APP,
    transmissionIntervalSeconds: TRANSMISSION_INTERVAL_DEFAULT_SECONDS,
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
    pagination: ParamsPagination = { page: 1, limite: 10 },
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
      },
    );
    // Map parameter types from backend to frontend for all objects
    if (data.elements) {
      data.elements = data.elements.map((obj: ObjetSurveille) => {
        if (obj.parametres) {
          obj.parametres = obj.parametres.map(mapParameterFromBackend);
        }
        obj.appareils = normalizeAppareils(obj.appareils);
        return obj;
      });
    }
    return data;
  },

  /**
   * Retrieve a single object by its ID (including populated parametres & appareils).
   * Requirements: 3.5
   */
  async obtenirObjet(id: string): Promise<ObjetSurveille> {
    const { data } = await apiClient.get<ObjetSurveille>(`/objets/${id}`);
    // Map parameter types from backend to frontend
    if (data.parametres) {
      data.parametres = data.parametres.map(mapParameterFromBackend);
    }
    data.appareils = normalizeAppareils(data.appareils);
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
    payload: RequeteModifierObjet,
  ): Promise<ObjetSurveille> {
    const { data } = await apiClient.put<ObjetSurveille>(
      `/objets/${id}`,
      payload,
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
   * List all parameters attached to a given object. With `complet`, each one
   * comes with its alert rules.
   * Requirements: 4.1
   */
  async listerParametres(objetId: string, complet = false): Promise<Parametre[]> {
    const { data } = await apiClient.get<ParametreBackend[]>(
      `/objets/${objetId}/parametres`,
      { params: complet ? { complet } : undefined },
    );
    return data.map(mapParameterFromBackend);
  },

  /**
   * Retrieve a single parameter.
   * Requirements: 4.1
   */
  async obtenirParametre(
    objetId: string,
    parametreId: string,
  ): Promise<Parametre> {
    const { data } = await apiClient.get<Parametre>(
      `/objets/${objetId}/parametres/${parametreId}`,
    );
    return mapParameterFromBackend(data);
  },

  /**
   * Add a new parameter (Numérique, Géospatial, or Chaîne) to an object.
   * Requirements: 4.1–4.7
   */
  async creerParametre(
    objetId: string,
    payload: RequeteCreerParametre,
  ): Promise<Parametre> {
    try {
      const { data } = await apiClient.post<Parametre>(
        `/objets/${objetId}/parametres`,
        mapParameterToBackend(payload),
      );
      return mapParameterFromBackend(data);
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
    payload: Partial<RequeteCreerParametre>,
  ): Promise<Parametre> {
    const { data } = await apiClient.put<Parametre>(
      `/objets/${objetId}/parametres/${parametreId}`,
      mapParameterToBackend(payload),
    );
    return mapParameterFromBackend(data);
  },

  /**
   * Delete a parameter.
   * Requirements: 4.1
   */
  async supprimerParametre(
    objetId: string,
    parametreId: string,
  ): Promise<void> {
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
        `/objets/${objetId}/appareil`,
      );
      return data ? mapAppareilFromBackend(data) : null;
    } catch {
      return null;
    }
  },

  /**
   * Update device settings : type (mobile_app / hardware_sensor),
   * transmission interval, and/or activation key for hardware devices.
   * Calls PATCH /v1/objets/{objetId}/appareil.
   */
  async modifierAppareil(
    objetId: string,
    payload: {
      typeAppareil?: "mobile_app" | "hardware_sensor";
      transmissionIntervalSeconds?: number;
      cleActivation?: string;
    },
  ): Promise<Appareil> {
    const { data } = await apiClient.patch<Appareil>(
      `/objets/${objetId}/appareil`,
      payload,
    );
    return mapAppareilFromBackend(data);
  },

  /**
   * Regenerate the API key for the device attached to an object.
   * Requirements: 7.4, 7.5
   */
  async regenererCleApi(objetId: string): Promise<Appareil> {
    try {
      const { data } = await apiClient.post<Appareil>(
        `/objets/${objetId}/appareil/regenerer-cle`,
      );
      return mapAppareilFromBackend(data);
    } catch (err) {
      if (USE_MOCKS) {
        const now = new Date().toISOString();
        return {
          id: `dev-${Date.now()}`,
          objetId,
          nom: "Dispositif",
          typeAppareil: DeviceKind.MOBILE_APP,
          transmissionIntervalSeconds: TRANSMISSION_INTERVAL_DEFAULT_SECONDS,
          cleApi: genererCleApi(),
          statut: StatutAppareil.INACTIF,
          createdAt: now,
          updatedAt: now,
        };
      }
      throw err;
    }
  },

  /**
   * L8.4 — Mint the pairing token whose short URL goes into the mobile QR code.
   *
   * Replaces the former inline payload: the QR now encodes only a URL, so the
   * phone always fetches the complete configuration (mappings + imposed
   * interval) instead of relying on a payload that could exceed QR density.
   * Every call mints a new token; older ones stay valid until they expire or
   * the device ceiling prunes them.
   *
   * Requirements: L8.4
   */
  async genererJetonConfigMobile(
    objetId: string,
    validiteJours?: number,
  ): Promise<JetonConfigMobile> {
    const { data } = await apiClient.post<JetonConfigMobile>(
      `/objets/${objetId}/appareil/qr-token`,
      null,
      validiteJours ? { params: { validiteJours } } : undefined,
    );
    return data;
  },

  /**
   * ETA vers la fin d'un trajet prédéfini actif (paramètre géospatial uniquement).
   */
  async calculerEta(
    objetId: string,
    parametreId: string,
  ): Promise<{
    destination: string;
    distanceRestanteMetres: number;
    vitesseMoyenneKmh: number;
    heureArriveeEstimee: string;
    niveauConfiance: number;
    calculeAt: string;
  }> {
    const { data } = await apiClient.get(
      `/objets/${objetId}/eta`,
      { params: { parametreId } },
    );
    return data;
  },
};

export default objectsService;
