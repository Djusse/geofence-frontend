/**
 * Payload QR v1 pour la configuration mobile Yowfencer.
 * @see plan.md §3 et §4
 */

import { buildMeasurementIngestUrl } from "@/lib/measurement-endpoint";
import {
  deviceSupportsQrCode,
  normalizeTransmissionIntervalSeconds,
} from "@/lib/device-profiles";
import { DeviceKind, TypeParametre, TypeRegleAlerte, type Parametre } from "@/types/objects";

export const MOBILE_QR_SCHEMA = "geofence-mobile-config" as const;
export const MOBILE_QR_VERSION = 1 as const;

/**
 * Plafond de la forme **complète** du payload (clés longues, lisibles).
 * Rendu en correction d'erreur `M`, qui tolère ~2331 octets utiles.
 */
export const MOBILE_QR_MAX_BYTES = 2048;

/**
 * L8.6 — plafond de la forme **compacte**, seul repli possible quand le payload
 * complet ne tient pas. Le rendu passe en correction `L` (capacité maximale,
 * 2953 octets utiles) ; on garde une marge de sécurité de ~12 % pour absorber
 * les tolérances de lecture des scanners bon marché.
 */
export const MOBILE_QR_COMPACT_MAX_BYTES = 2600;

export type MobileQrParametreType = "NUMERIQUE" | "GEOSPATIAL" | "CHAINE";

export interface MobileQrLimites {
  min?: number;
  max?: number;
}

export interface MobileQrCatalogueEntry {
  capteurId: string;
  parametreId: string;
  parametreNom: string;
  type: MobileQrParametreType;
  activer: true;
  /** Valeurs autorisées pour les paramètres CHAINE (simulation). */
  valeursPossibles?: string[];
  /** Limites d'alerte : le téléphone simule des valeurs autour. */
  limites?: MobileQrLimites;
}

export interface MobileQrFictifEntry {
  parametreId: string;
  parametreNom: string;
  type: MobileQrParametreType;
  unite?: string;
  activer: true;
  /** Valeurs autorisées pour les paramètres CHAINE (simulation). */
  valeursPossibles?: string[];
  /** Limites d'alerte : le téléphone simule des valeurs autour. */
  limites?: MobileQrLimites;
}

export interface MobileQrConfigPayload {
  v: typeof MOBILE_QR_VERSION;
  schema: typeof MOBILE_QR_SCHEMA;
  generatedAt: string;
  objet: {
    id: string;
    nom: string;
  };
  /**
   * Dispositif ciblé par le QR (décision A8).
   * Le mobile refuse tout QR dont `typeAppareil` n'est pas `mobile_app`.
   */
  dispositif: {
    typeAppareil: DeviceKind;
    appairage: "qr_code" | "hardware_provisioning";
  };
  lienEnvoi: string;
  /** L6 — intervalle d'envoi imposé par le dispositif, en secondes. */
  transmissionIntervalSeconds: number;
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

/**
 * Retrouve l'identifiant d'un capteur du catalogue à partir du nom saisi et du
 * type de paramètre, en réutilisant strictement les règles d'alias du QR.
 *
 * Permet au formulaire d'afficher le capteur réellement ciblé (et donc de
 * savoir si la grandeur est physique ou simulée) sans dupliquer la logique de
 * résolution utilisée lors de la génération du QR.
 */
export function inferCatalogSensorId(
  nom: string,
  type: TypeParametre,
): string | undefined {
  const trimmed = nom.trim();
  if (!trimmed) {
    return undefined;
  }
  return findAliasMatch(normalizeParametreNom(trimmed), toMobileQrType(type));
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

/** Même règle que `AlertLimits` côté serveur : les bornes les plus larges. */
function getLimites(parametre: Parametre): MobileQrLimites | undefined {
  if (parametre.type !== TypeParametre.NUMERIQUE) {
    return undefined;
  }
  const mins: number[] = [];
  const maxs: number[] = [];
  for (const regle of parametre.regles ?? []) {
    if (regle.type === TypeRegleAlerte.SEUIL_SIMPLE) {
      (regle.direction === "min" ? mins : maxs).push(regle.valeur);
    } else if (regle.type === TypeRegleAlerte.SEUIL_DYNAMIQUE) {
      for (const plage of regle.plagesHoraires) {
        if (plage.valeurMin != null) mins.push(plage.valeurMin);
        if (plage.valeurMax != null) maxs.push(plage.valeurMax);
      }
    }
  }
  if (mins.length === 0 && maxs.length === 0) {
    return undefined;
  }
  return {
    ...(mins.length ? { min: Math.min(...mins) } : {}),
    ...(maxs.length ? { max: Math.max(...maxs) } : {}),
  };
}

function buildQrEntryExtras(parametre: Parametre): {
  unite?: string;
  valeursPossibles?: string[];
  limites?: MobileQrLimites;
} {
  const unite = getParametreUnite(parametre);
  const valeursPossibles = getChaineValeursPossibles(parametre);
  const limites = getLimites(parametre);
  return {
    ...(unite ? { unite } : {}),
    ...(valeursPossibles ? { valeursPossibles } : {}),
    ...(limites ? { limites } : {}),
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
  /** Type du dispositif ciblé ; `mobile_app` par défaut (décision A8). */
  typeAppareil?: DeviceKind;
  generatedAt?: string;
  /**
   * L6 — intervalle d'envoi imposé par le dispositif, en secondes.
   *
   * Il n'est plus optionnel : la valeur est portée par l'appareil côté serveur,
   * embarquée dans le QR et appliquée telle quelle par l'application mobile.
   * Le mobile n'a plus de raison ni de moyen de la modifier localement.
   */
  transmissionIntervalSeconds: number;
}

export function buildMobileQrConfigPayload(
  input: BuildMobileQrConfigInput,
): MobileQrConfigPayload {
  const { catalogue, fictifs } = resolveMobileQrMappings(input.parametres);
  const typeAppareil = input.typeAppareil ?? DeviceKind.MOBILE_APP;

  const payload: MobileQrConfigPayload = {
    v: MOBILE_QR_VERSION,
    schema: MOBILE_QR_SCHEMA,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    objet: {
      id: input.objetId,
      nom: input.objetNom?.trim() || input.objetId.slice(0, 8),
    },
    dispositif: {
      typeAppareil,
      appairage: deviceSupportsQrCode(typeAppareil)
        ? "qr_code"
        : "hardware_provisioning",
    },
    lienEnvoi: buildMeasurementIngestUrl(input.objetId, input.cleApi),
    // L6 : l'intervalle est toujours présent dans le payload, jamais optionnel.
    transmissionIntervalSeconds: normalizeTransmissionIntervalSeconds(
      input.transmissionIntervalSeconds,
    ),
    capteursCatalogue: catalogue,
    capteursFictifs: fictifs,
  };

  return payload;
}

export function serializeMobileQrConfig(payload: MobileQrConfigPayload): string {
  return JSON.stringify(payload);
}

/** Entrée de catalogue, forme compacte (L8.6). */
interface CompactCatalogueEntry {
  /** capteurId */
  k: string;
  /** parametreId */
  p: string;
  /** parametreNom */
  n: string;
  /** type */
  t: MobileQrParametreType;
  /** valeursPossibles */
  v?: string[];
  /** limites d'alerte */
  m?: MobileQrLimites;
  /** activer === false (omis quand le capteur est actif, le cas nominal) */
  a?: 0;
}

/** Entrée fictive, forme compacte (L8.6). */
interface CompactFictifEntry {
  p: string;
  n: string;
  t: MobileQrParametreType;
  /** unite */
  u?: string;
  v?: string[];
  /** limites d'alerte */
  m?: MobileQrLimites;
  a?: 0;
}

/**
 * Payload compact (L8.6), utilisé **uniquement** en repli hors ligne.
 *
 * Objectif : faire tenir un payload déjà trop gros pour la forme complète dans
 * un QR encore scannable. On agit sur ce qui est réellement compressible — le
 * nom des clés — et on ne retire **jamais** l'intervalle imposé (`i`), le lien
 * d'envoi (`l`) ni les mappings : ce sont précisément les données dont la perte
 * silencieuse a motivé L8.1.
 *
 * Seul `generatedAt` disparaît : c'est une métadonnée de diagnostic, sans effet
 * sur la configuration appliquée sur le téléphone. Le mobile la traite déjà
 * comme optionnelle.
 */
export interface CompactMobileQrConfigPayload {
  v: typeof MOBILE_QR_VERSION;
  /** Marqueur de forme compacte, testé en premier à la lecture. */
  c: 1;
  /** objet.id */
  o: string;
  /** objet.nom */
  nm?: string;
  /** lienEnvoi */
  l: string;
  /** transmissionIntervalSeconds — toujours présent (L6). */
  i: number;
  /** dispositif */
  d?: { t: string; g?: string };
  /** capteursCatalogue */
  k?: CompactCatalogueEntry[];
  /** capteursFictifs */
  f?: CompactFictifEntry[];
}

function compactCatalogueEntry(entry: MobileQrCatalogueEntry): CompactCatalogueEntry {
  const compact: CompactCatalogueEntry = {
    k: entry.capteurId,
    p: entry.parametreId,
    n: entry.parametreNom,
    t: entry.type,
  };
  if (entry.valeursPossibles?.length) {
    compact.v = entry.valeursPossibles;
  }
  if (entry.limites) {
    compact.m = entry.limites;
  }
  if (!entry.activer) {
    compact.a = 0;
  }
  return compact;
}

function compactFictifEntry(entry: MobileQrFictifEntry): CompactFictifEntry {
  const compact: CompactFictifEntry = {
    p: entry.parametreId,
    n: entry.parametreNom,
    t: entry.type,
  };
  if (entry.unite) {
    compact.u = entry.unite;
  }
  if (entry.valeursPossibles?.length) {
    compact.v = entry.valeursPossibles;
  }
  if (entry.limites) {
    compact.m = entry.limites;
  }
  if (!entry.activer) {
    compact.a = 0;
  }
  return compact;
}

/** Projette le payload complet sur la forme compacte, sans perte fonctionnelle. */
export function compactMobileQrConfigPayload(
  payload: MobileQrConfigPayload,
): CompactMobileQrConfigPayload {
  const compact: CompactMobileQrConfigPayload = {
    v: MOBILE_QR_VERSION,
    c: 1,
    o: payload.objet.id,
    nm: payload.objet.nom,
    l: payload.lienEnvoi,
    i: payload.transmissionIntervalSeconds,
  };

  if (payload.dispositif) {
    compact.d = payload.dispositif.appairage
      ? { t: payload.dispositif.typeAppareil, g: payload.dispositif.appairage }
      : { t: payload.dispositif.typeAppareil };
  }
  if (payload.capteursCatalogue.length > 0) {
    compact.k = payload.capteursCatalogue.map(compactCatalogueEntry);
  }
  if (payload.capteursFictifs.length > 0) {
    compact.f = payload.capteursFictifs.map(compactFictifEntry);
  }

  return compact;
}

export function serializeCompactMobileQrConfig(
  payload: MobileQrConfigPayload,
): string {
  return JSON.stringify(compactMobileQrConfigPayload(payload));
}

function utf8Bytes(value: string): number {
  return new TextEncoder().encode(value).length;
}

/**
 * Contenu QR prêt à être affiché.
 *
 * L8.1 — plus de repli « lien seul » silencieux : un payload qui ne peut pas
 * être encodé produit une variante `error` qui ne porte **aucun** `content`.
 * Rendre un QR amputé du mapping et de l'intervalle donnerait l'illusion d'une
 * configuration valide tout en perdant des paramètres ; l'interface est donc
 * obligée de traiter le cas explicitement (l'absence de `content` est vérifiée
 * par le compilateur).
 *
 * L8.6 — la forme compacte s'intercale entre les deux : si le payload complet
 * dépasse `MOBILE_QR_MAX_BYTES` mais que sa projection compacte tient dans
 * `MOBILE_QR_COMPACT_MAX_BYTES`, on encode la forme compacte (`encoding:
 * "compact"`), que le mobile sait relire. On ne sacrifie jamais l'intervalle :
 * la compaction ne touche qu'au nom des clés.
 */
export type MobileQrContent =
  | {
      kind: "config";
      /** Forme réellement encodée ; pilote la correction d'erreur au rendu. */
      encoding: "full" | "compact";
      content: string;
      payload: MobileQrConfigPayload;
    }
  | {
      kind: "error";
      reason: "size-limit";
      /** Taille de la plus petite forme obtenue, en octets UTF-8. */
      observedBytes: number;
      /** Plafond au-delà duquel un QR n'est plus lisible de façon fiable. */
      maxBytes: number;
      payload: MobileQrConfigPayload;
    };

/**
 * Sérialise le payload QR, en choisissant la forme la plus lisible qui tient.
 *
 * @throws rien — un dépassement de taille n'est plus une dégradation silencieuse
 * mais une variante `error` explicite que l'appelant doit traiter.
 */
export function buildMobileQrContent(input: BuildMobileQrConfigInput): MobileQrContent {
  const payload = buildMobileQrConfigPayload(input);

  const fullContent = serializeMobileQrConfig(payload);
  const fullBytes = utf8Bytes(fullContent);
  if (fullBytes <= MOBILE_QR_MAX_BYTES) {
    return { kind: "config", encoding: "full", content: fullContent, payload };
  }

  // Forme complète trop grosse : on tente la compaction avant d'abandonner.
  const compactContent = serializeCompactMobileQrConfig(payload);
  const compactBytes = utf8Bytes(compactContent);
  if (compactBytes <= MOBILE_QR_COMPACT_MAX_BYTES) {
    return { kind: "config", encoding: "compact", content: compactContent, payload };
  }

  // `observedBytes` décrit la meilleure forme atteinte : c'est le chiffre qui
  // permet à l'utilisateur de juger de l'effort de réduction restant.
  return {
    kind: "error",
    reason: "size-limit",
    observedBytes: compactBytes,
    maxBytes: MOBILE_QR_COMPACT_MAX_BYTES,
    payload,
  };
}
