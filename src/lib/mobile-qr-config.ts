/**
 * Payload QR v1 pour la configuration mobile Geofence.
 * @see plan.md §3 et §4
 */

import { buildMeasurementIngestUrl } from "@/lib/measurement-endpoint";
import { TypeParametre, type Parametre } from "@/types/objects";

export const MOBILE_QR_SCHEMA = "geofence-mobile-config" as const;
export const MOBILE_QR_VERSION = 1 as const;
export const MOBILE_QR_MAX_BYTES = 2048;

export type MobileQrParametreType = "NUMERIQUE" | "GEOSPATIAL" | "CHAINE";

export interface MobileQrCatalogueEntry {
  capteurId: string;
  parametreId: string;
  parametreNom: string;
  type: MobileQrParametreType;
  activer: true;
  /** Valeurs autorisées pour les paramètres CHAINE (simulation). */
  valeursPossibles?: string[];
}

export interface MobileQrFictifEntry {
  parametreId: string;
  parametreNom: string;
  type: MobileQrParametreType;
  unite?: string;
  activer: true;
  /** Valeurs autorisées pour les paramètres CHAINE (simulation). */
  valeursPossibles?: string[];
}

export interface MobileQrConfigPayload {
  v: typeof MOBILE_QR_VERSION;
  schema: typeof MOBILE_QR_SCHEMA;
  generatedAt: string;
  objet: {
    id: string;
    nom: string;
  };
  lienEnvoi: string;
  transmissionIntervalSeconds?: number;
  capteursCatalogue: MobileQrCatalogueEntry[];
  capteursFictifs: MobileQrFictifEntry[];
}

export interface MobileQrResolution {
  catalogue: MobileQrCatalogueEntry[];
  fictifs: MobileQrFictifEntry[];
}

interface CatalogAliasRule {
  capteurId: string;
  type: MobileQrParametreType;
  aliases: readonly string[];
}

/** Capteurs présents dans le catalogue mobile (`constants/sensors.ts`). */
export const MOBILE_CATALOG_SENSOR_IDS = new Set([
  "gps_position",
  "gps_vitesse",
  "gps_altitude",
  "gps_cap",
  "accelerometre",
  "batterie",
  "batterie_etat",
  "reseau_type",
]);

const CATALOG_ALIAS_RULES: readonly CatalogAliasRule[] = [
  {
    capteurId: "gps_position",
    type: "GEOSPATIAL",
    aliases: ["position", "gps", "localisation", "geo"],
  },
  {
    capteurId: "gps_vitesse",
    type: "NUMERIQUE",
    aliases: ["vitesse", "speed", "velocity"],
  },
  {
    capteurId: "gps_altitude",
    type: "NUMERIQUE",
    aliases: ["altitude", "alt"],
  },
  {
    capteurId: "gps_cap",
    type: "NUMERIQUE",
    aliases: ["cap", "heading", "direction", "orientation"],
  },
  {
    capteurId: "accelerometre",
    type: "NUMERIQUE",
    aliases: ["acceleration", "accel", "accelerometre"],
  },
  {
    capteurId: "batterie",
    type: "NUMERIQUE",
    aliases: ["batterie", "battery", "niveau_batterie", "battery_level"],
  },
  {
    capteurId: "batterie_etat",
    type: "CHAINE",
    aliases: ["batterie_etat", "battery_state", "etat_charge", "charging_state"],
  },
  {
    capteurId: "reseau_type",
    type: "CHAINE",
    aliases: ["reseau", "network", "connexion", "network_type"],
  },
];

const TYPE_UNIQUE_CATALOG: Partial<Record<MobileQrParametreType, string>> = {
  GEOSPATIAL: "gps_position",
};

export function normalizeParametreNom(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
}

function toMobileQrType(type: TypeParametre): MobileQrParametreType {
  return type as MobileQrParametreType;
}

function findAliasMatch(
  normalizedNom: string,
  type: MobileQrParametreType,
): string | undefined {
  for (const rule of CATALOG_ALIAS_RULES) {
    if (rule.type !== type || !MOBILE_CATALOG_SENSOR_IDS.has(rule.capteurId)) {
      continue;
    }
    if (rule.aliases.includes(normalizedNom)) {
      return rule.capteurId;
    }
  }
  return undefined;
}

function getParametreUnite(parametre: Parametre): string | undefined {
  if (parametre.type === TypeParametre.NUMERIQUE) {
    return parametre.unite;
  }
  return undefined;
}

function getChaineValeursPossibles(parametre: Parametre): string[] | undefined {
  if (parametre.type !== TypeParametre.CHAINE) {
    return undefined;
  }
  const values = parametre.configuration?.valeursAutorisees
    ?.map((value) => value.trim())
    .filter(Boolean);
  return values?.length ? values : undefined;
}

function buildQrEntryExtras(parametre: Parametre): {
  unite?: string;
  valeursPossibles?: string[];
} {
  const unite = getParametreUnite(parametre);
  const valeursPossibles = getChaineValeursPossibles(parametre);
  return {
    ...(unite ? { unite } : {}),
    ...(valeursPossibles ? { valeursPossibles } : {}),
  };
}

function getCatalogSensorType(capteurId: string): MobileQrParametreType | undefined {
  return CATALOG_ALIAS_RULES.find((rule) => rule.capteurId === capteurId)?.type;
}

/**
 * Résout les paramètres web actifs en entrées catalogue ou fictives.
 */
export function resolveMobileQrMappings(parametres: Parametre[]): MobileQrResolution {
  const actifs = parametres.filter((p) => p.estActif !== false);
  const catalogue: MobileQrCatalogueEntry[] = [];
  const fictifs: MobileQrFictifEntry[] = [];
  const usedCapteurIds = new Set<string>();

  type PendingParam = {
    parametre: Parametre;
    normalizedNom: string;
    mobileType: MobileQrParametreType;
  };

  const unmatched: PendingParam[] = [];

  for (const parametre of actifs) {
    const mobileType = toMobileQrType(parametre.type);
    const explicitId = parametre.capteurMobileId?.trim();

    if (
      explicitId &&
      MOBILE_CATALOG_SENSOR_IDS.has(explicitId) &&
      !usedCapteurIds.has(explicitId)
    ) {
      const catalogType = getCatalogSensorType(explicitId);
      if (catalogType && catalogType === mobileType) {
        usedCapteurIds.add(explicitId);
        catalogue.push({
          capteurId: explicitId,
          parametreId: parametre.id,
          parametreNom: parametre.nom,
          type: mobileType,
          activer: true,
          ...buildQrEntryExtras(parametre),
        });
        continue;
      }
    }

    const normalizedNom = normalizeParametreNom(parametre.nom);
    const capteurId = findAliasMatch(normalizedNom, mobileType);

    if (capteurId && !usedCapteurIds.has(capteurId)) {
      usedCapteurIds.add(capteurId);
      catalogue.push({
        capteurId,
        parametreId: parametre.id,
        parametreNom: parametre.nom,
        type: mobileType,
        activer: true,
        ...buildQrEntryExtras(parametre),
      });
      continue;
    }

    unmatched.push({ parametre, normalizedNom, mobileType });
  }

  const unmatchedByType = new Map<MobileQrParametreType, PendingParam[]>();
  for (const entry of unmatched) {
    const list = unmatchedByType.get(entry.mobileType) ?? [];
    list.push(entry);
    unmatchedByType.set(entry.mobileType, list);
  }

  for (const [type, entries] of unmatchedByType) {
    if (entries.length !== 1) {
      continue;
    }
    const defaultCapteurId = TYPE_UNIQUE_CATALOG[type];
    if (!defaultCapteurId || usedCapteurIds.has(defaultCapteurId)) {
      continue;
    }

    const entry = entries[0];
    usedCapteurIds.add(defaultCapteurId);
    catalogue.push({
      capteurId: defaultCapteurId,
      parametreId: entry.parametre.id,
      parametreNom: entry.parametre.nom,
      type: entry.mobileType,
      activer: true,
      ...buildQrEntryExtras(entry.parametre),
    });

    const index = unmatched.findIndex((u) => u.parametre.id === entry.parametre.id);
    if (index >= 0) {
      unmatched.splice(index, 1);
    }
  }

  for (const entry of unmatched) {
    fictifs.push({
      parametreId: entry.parametre.id,
      parametreNom: entry.parametre.nom,
      type: entry.mobileType,
      activer: true,
      ...buildQrEntryExtras(entry.parametre),
    });
  }

  return { catalogue, fictifs };
}

export interface BuildMobileQrConfigInput {
  objetId: string;
  objetNom: string;
  cleApi: string;
  parametres: Parametre[];
  generatedAt?: string;
  /** Phase 4 : inclure une suggestion d'intervalle global (optionnel). */
  includeTransmissionIntervalSeconds?: boolean;
  suggestedTransmissionIntervalSeconds?: number;
}

export function buildMobileQrConfigPayload(
  input: BuildMobileQrConfigInput,
): MobileQrConfigPayload {
  const { catalogue, fictifs } = resolveMobileQrMappings(input.parametres);

  const payload: MobileQrConfigPayload = {
    v: MOBILE_QR_VERSION,
    schema: MOBILE_QR_SCHEMA,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    objet: {
      id: input.objetId,
      nom: input.objetNom?.trim() || input.objetId.slice(0, 8),
    },
    lienEnvoi: buildMeasurementIngestUrl(input.objetId, input.cleApi),
    capteursCatalogue: catalogue,
    capteursFictifs: fictifs,
  };

  if (input.includeTransmissionIntervalSeconds) {
    payload.transmissionIntervalSeconds =
      input.suggestedTransmissionIntervalSeconds ?? 30;
  }

  return payload;
}

export function serializeMobileQrConfig(payload: MobileQrConfigPayload): string {
  return JSON.stringify(payload);
}

export type MobileQrContent =
  | { kind: "config"; content: string; payload: MobileQrConfigPayload }
  | { kind: "link-only"; content: string; reason: "size-limit" };

/**
 * Sérialise le payload QR ou retombe sur le lien seul si > 2 Ko.
 */
export function buildMobileQrContent(input: BuildMobileQrConfigInput): MobileQrContent {
  const payload = buildMobileQrConfigPayload(input);
  const content = serializeMobileQrConfig(payload);

  if (new TextEncoder().encode(content).length > MOBILE_QR_MAX_BYTES) {
    return {
      kind: "link-only",
      content: payload.lienEnvoi,
      reason: "size-limit",
    };
  }

  return { kind: "config", content, payload };
}
