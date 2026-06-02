/**
 * Client-side export utilities (CSV / JSON download).
 * Requirements: 12.1, 12.7
 */

import type { LigneExportMesure } from "@/types/reports";
import type { FormatExport } from "@/types/api";
import type { Mesure } from "@/types/measurements";
import type { MesureGeospatiale } from "@/types/geospatial";

const LIMITE_EXPORT_DEFAUT = 10_000;

export function obtenirLimiteExport(): number {
  return LIMITE_EXPORT_DEFAUT;
}

function estMesureGeospatiale(v: unknown): v is MesureGeospatiale {
  return (
    typeof v === "object" &&
    v !== null &&
    "position" in v &&
    typeof (v as MesureGeospatiale).position === "object"
  );
}

export function formaterValeurMesure(valeur: Mesure["valeur"]): string {
  if (typeof valeur === "number") return String(valeur);
  if (typeof valeur === "string") return valeur;
  if (estMesureGeospatiale(valeur)) {
    const [lng, lat] = valeur.position.coordinates;
    return `${lat},${lng}`;
  }
  return JSON.stringify(valeur);
}

export function mesureVersLigne(
  m: Mesure,
  meta?: { objetNom?: string; parametreNom?: string; unite?: string }
): LigneExportMesure {
  return {
    id: m.id,
    objetId: m.objetId,
    objetNom: meta?.objetNom,
    parametreId: m.parametreId,
    parametreNom: meta?.parametreNom,
    valeur: formaterValeurMesure(m.valeur),
    unite: meta?.unite,
    statut: m.statut,
    timestamp: m.timestamp,
    appareilId: m.appareilId,
  };
}

function echapperCsv(val: string): string {
  if (val.includes(",") || val.includes('"') || val.includes("\n")) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function lignesVersCsv(lignes: LigneExportMesure[], inclureMeta = false): string {
  const headers = [
    "id",
    "objet_id",
    "parametre_id",
    ...(inclureMeta ? ["objet_nom", "parametre_nom"] : []),
    "valeur",
    "unite",
    "statut",
    "timestamp",
    "appareil_id",
  ];
  const rows = lignes.map((l) => {
    const base = [
      l.id,
      l.objetId,
      l.parametreId,
      ...(inclureMeta ? [l.objetNom ?? "", l.parametreNom ?? ""] : []),
      l.valeur,
      l.unite ?? "",
      l.statut,
      l.timestamp,
      l.appareilId ?? "",
    ];
    return base.map(echapperCsv).join(",");
  });
  return [headers.join(","), ...rows].join("\n");
}

export function lignesVersJson(lignes: LigneExportMesure[]): string {
  return JSON.stringify(lignes, null, 2);
}

export function telechargerFichier(
  contenu: string,
  nomFichier: string,
  typeMime: string
): void {
  const blob = new Blob([contenu], { type: typeMime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nomFichier;
  a.click();
  URL.revokeObjectURL(url);
}

export function exporterEtTelecharger(
  lignes: LigneExportMesure[],
  format: FormatExport,
  prefixeNom = "geofence-export"
): void {
  const date = new Date().toISOString().slice(0, 10);
  if (format === "csv") {
    telechargerFichier(
      lignesVersCsv(lignes, true),
      `${prefixeNom}-${date}.csv`,
      "text/csv;charset=utf-8"
    );
  } else {
    telechargerFichier(
      lignesVersJson(lignes),
      `${prefixeNom}-${date}.json`,
      "application/json"
    );
  }
}

export function appliquerLimiteExport<T>(
  items: T[],
  limite: number,
  echantillonnage: boolean
): { items: T[]; tronque: boolean } {
  if (items.length <= limite) {
    return { items, tronque: false };
  }
  if (echantillonnage) {
    const pas = Math.ceil(items.length / limite);
    const echantillon = items.filter((_, i) => i % pas === 0).slice(0, limite);
    return { items: echantillon, tronque: true };
  }
  return { items: items.slice(0, limite), tronque: true };
}
