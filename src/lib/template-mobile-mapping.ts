/**
 * Aperçu du mapping mobile pour les types de paramètres de template (P1 plan-qr-plateforme).
 */

import { resolveMobileQrMappings, type MobileQrResolution } from "@/lib/mobile-qr-config";
import { TypeParametre, type DefinitionTypeParametre, type Parametre } from "@/types/objects";

const PREVIEW_OBJET_ID = "00000000-0000-0000-0000-000000000000";

function templateTypeToPreviewParametre(
  def: DefinitionTypeParametre,
  index: number,
): Parametre {
  const base = {
    id: `template-preview-${index}`,
    objetId: PREVIEW_OBJET_ID,
    nom: def.nom,
    estActif: true,
    capteurMobileId: def.capteurMobileId,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  if (def.type === TypeParametre.NUMERIQUE) {
    return {
      ...base,
      type: TypeParametre.NUMERIQUE,
      unite: def.unite,
      regles: [],
    };
  }

  if (def.type === TypeParametre.GEOSPATIAL) {
    return {
      ...base,
      type: TypeParametre.GEOSPATIAL,
      configuration: {
        zonesCercle: [],
        zonesPolygone: [],
      },
    };
  }

  return {
    ...base,
    type: TypeParametre.CHAINE,
    configuration: {
      valeursAutorisees: def.valeursAutorisees ?? [],
      valeursDeclenchantes: [],
      severite: "avertissement",
    },
  };
}

/** Résout le mapping mobile probable pour un template (sans instance réelle). */
export function resolveTemplateMobileMappings(
  typesParametres: DefinitionTypeParametre[],
): MobileQrResolution {
  const parametres = typesParametres
    .filter((def) => def.nom.trim())
    .map(templateTypeToPreviewParametre);
  return resolveMobileQrMappings(parametres);
}

export function parseTemplateValeursAutorisees(raw: string): string[] {
  return raw
    .split(/[,;]/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export function formatTemplateValeursAutorisees(values: string[] | undefined): string {
  return values?.join(", ") ?? "";
}
