/**
 * Conversion entre types API (ObjetSurveille) et état Redux (MonitoredObject).
 */

import { StatutObjet } from "@/types/objects";
import type { ObjetSurveille } from "@/types/objects";
import type { MonitoredObject } from "@/store/slices/objectsSlice";

function statutVersUi(
  statut: StatutObjet,
  derniereMesureAt?: string | null
): MonitoredObject["status"] {
  // Un objet ne peut être actif que s'il a déjà émis au moins une mesure.
  const aMesure = !!derniereMesureAt;
  switch (statut) {
    case StatutObjet.ACTIF:
      return aMesure ? "active" : "inactive";
    case StatutObjet.AVERTISSEMENT:
      return aMesure ? "warning" : "inactive";
    default:
      return "inactive";
  }
}

export function objetSurveilleVersMonitoredObject(
  obj: ObjetSurveille
): MonitoredObject {
  return {
    id: obj.id,
    name: obj.nom,
    description: obj.description,
    type: obj.type,
    userId: obj.utilisateurId,
    plateformeId: obj.plateformeId,
    status: statutVersUi(obj.statut, obj.derniereMesureAt),
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    lastMeasurementAt: obj.derniereMesureAt,
    parametres: obj.parametres,
    appareils: obj.appareils,
    photos: obj.photos,
  };
}

export function monitoredObjectVersRequeteCreer(obj: {
  nom: string;
  description?: string;
  type?: string;
}): { nom: string; description?: string; type: string } {
  return {
    nom: obj.nom,
    description: obj.description || undefined,
    type: obj.type ?? "Particulier",
  };
}

export function monitoredObjectVersRequeteModifier(obj: {
  name: string;
  description?: string;
  type?: string;
}): { nom: string; description?: string; type?: string } {
  return {
    nom: obj.name,
    description: obj.description || undefined,
    type: obj.type,
  };
}

export function uiStatutVersApi(
  status?: MonitoredObject["status"]
): string | undefined {
  switch (status) {
    case "active":
      return "actif";
    case "warning":
      return "avertissement";
    case "inactive":
      return "inactif";
    default:
      return undefined;
  }
}
