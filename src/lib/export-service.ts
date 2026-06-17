/**
 * Data export API service.
 * Mock data is only used when NEXT_PUBLIC_USE_MOCKS=true.
 * Requirements: 12.1, 12.7, 19.1
 */

import apiClient, { USE_MOCKS } from "./api-client";
import type { OptionsExport, ResultatExport } from "@/types/reports";
import type { Mesure } from "@/types/measurements";
import {
  appliquerLimiteExport,
  mesureVersLigne,
  obtenirLimiteExport,
} from "./export-utils";

function genererMesuresMock(options: OptionsExport): Mesure[] {
  const debut = new Date(options.plageDate.debut).getTime();
  const fin = new Date(options.plageDate.fin).getTime();
  const duree = Math.max(fin - debut, 3600_000);
  const points = Math.min(500, Math.floor(duree / 3600_000) + 1);

  const mesures: Mesure[] = [];
  for (const paramId of options.parametreIds) {
    for (let i = 0; i < points; i++) {
      const ts = new Date(debut + (i / points) * duree).toISOString();
      mesures.push({
        id: `mes-${paramId}-${i}`,
        parametreId: paramId,
        objetId: options.objetIds?.[0] ?? "obj-1",
        appareilId: "dev-1",
        valeur: 20 + Math.sin(i / 3) * 5 + Math.random() * 2,
        timestamp: ts,
        statut: i > points - 3 ? "avertissement" : "normal",
      });
    }
  }
  return mesures.sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}

function buildExportMock(options: OptionsExport): ResultatExport {
  const limite = options.limite ?? obtenirLimiteExport();
  let mesures = genererMesuresMock(options);
  const total = mesures.length;
  const { items, tronque } = appliquerLimiteExport(
    mesures,
    limite,
    options.echantillonnage ?? false
  );
  mesures = items;

  return {
    mesures: mesures.map((m) => mesureVersLigne(m)),
    total,
    tronque,
    limiteAppliquee: limite,
  };
}

const exportService = {
  obtenirLimiteExport,

  async exporterMesures(options: OptionsExport): Promise<ResultatExport> {
    if (USE_MOCKS) {
      return buildExportMock(options);
    }
    const { data } = await apiClient.post<ResultatExport>("/export/mesures", options);
    return data;
  },
};

export default exportService;
