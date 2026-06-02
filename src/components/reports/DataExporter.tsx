"use client";

import { useMemo, useState } from "react";
import { Download, FileJson, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import exportService from "@/lib/export-service";
import { exporterEtTelecharger } from "@/lib/export-utils";
import type { FormatExport } from "@/types/api";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre } from "@/types/objects";

const PERIODES = [
  { id: "24h", label: "24 dernières heures", heures: 24 },
  { id: "7d", label: "7 derniers jours", heures: 24 * 7 },
  { id: "30d", label: "30 derniers jours", heures: 24 * 30 },
] as const;

export interface DataExporterProps {
  objects: MonitoredObject[];
}

export function DataExporter({ objects }: DataExporterProps) {
  const [objetId, setObjetId] = useState(objects[0]?.id ?? "");
  const [paramIds, setParamIds] = useState<string[]>([]);
  const [periode, setPeriode] = useState<string>("7d");
  const [format, setFormat] = useState<FormatExport>("csv");
  const [echantillonnage, setEchantillonnage] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [avertissement, setAvertissement] = useState<string | null>(null);

  const selectedObject = objects.find((o) => o.id === objetId);
  const parametres = selectedObject?.parametres ?? [];

  const plageDate = useMemo(() => {
    const p = PERIODES.find((x) => x.id === periode) ?? PERIODES[1];
    const fin = new Date();
    const debut = new Date(fin.getTime() - p.heures * 3600_000);
    return { debut: debut.toISOString(), fin: fin.toISOString() };
  }, [periode]);

  function toggleParam(id: string) {
    setParamIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleExport() {
    if (paramIds.length === 0) {
      setMessage("Sélectionnez au moins un paramètre.");
      return;
    }
    setIsExporting(true);
    setMessage(null);
    setAvertissement(null);
    try {
      const result = await exportService.exporterMesures({
        format,
        parametreIds: paramIds,
        objetIds: objetId ? [objetId] : undefined,
        plageDate,
        echantillonnage,
      });

      if (result.tronque) {
        setAvertissement(
          echantillonnage
            ? `Jeu de données échantillonné : ${result.mesures.length} lignes exportées sur ${result.total} (${result.limiteAppliquee} max).`
            : `Export tronqué à ${result.limiteAppliquee} lignes sur ${result.total} disponibles. Activez l'échantillonnage pour couvrir toute la période.`
        );
      }

      exporterEtTelecharger(result.mesures, format, "geofence-mesures");
      setMessage(`${result.mesures.length} mesure(s) exportée(s) en ${format.toUpperCase()}.`);
    } catch {
      setMessage("Erreur lors de l'export.");
    } finally {
      setIsExporting(false);
    }
  }

  if (objects.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Créez au moins un objet surveillé pour exporter des mesures.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Download className="size-4" aria-hidden />
          Export des mesures
        </CardTitle>
        <CardDescription className="text-xs">
          Téléchargez l&apos;historique au format CSV ou JSON. Limite :{" "}
          {exportService.obtenirLimiteExport().toLocaleString("fr-FR")} lignes par export.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Objet</Label>
            <Select value={objetId} onValueChange={(v) => { if (v) { setObjetId(v); setParamIds([]); } }}>
              <SelectTrigger>
                <SelectValue placeholder="Choisir un objet" />
              </SelectTrigger>
              <SelectContent>
                {objects.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Période</Label>
            <Select value={periode} onValueChange={(v) => v && setPeriode(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODES.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Paramètres</Label>
          <div className="flex flex-wrap gap-2">
            {parametres.length === 0 ? (
              <p className="text-xs text-muted-foreground">Aucun paramètre sur cet objet.</p>
            ) : (
              parametres.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-2 text-xs border rounded-lg px-2.5 py-1.5 cursor-pointer hover:bg-muted/50"
                >
                  <Checkbox
                    checked={paramIds.includes(p.id)}
                    onCheckedChange={() => toggleParam(p.id)}
                  />
                  <span>{p.nom}</span>
                  <span className="text-muted-foreground">
                    ({p.type === TypeParametre.NUMERIQUE ? "num." : p.type === TypeParametre.GEOSPATIAL ? "géo." : "txt."})
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Format</Label>
            <Select value={format} onValueChange={(v) => v && setFormat(v as FormatExport)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">
                  <span className="flex items-center gap-2">
                    <FileSpreadsheet className="size-3.5" /> CSV
                  </span>
                </SelectItem>
                <SelectItem value="json">
                  <span className="flex items-center gap-2">
                    <FileJson className="size-3.5" /> JSON
                  </span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox
                checked={echantillonnage}
                onCheckedChange={(v) => setEchantillonnage(v === true)}
              />
              Échantillonnage si limite dépassée
            </label>
          </div>
        </div>

        {avertissement && (
          <Alert>
            <AlertTitle className="text-sm">Limite d&apos;export</AlertTitle>
            <AlertDescription className="text-xs">{avertissement}</AlertDescription>
          </Alert>
        )}

        <Button onClick={() => void handleExport()} disabled={isExporting} className="gap-1.5">
          {isExporting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Download className="size-4" aria-hidden />
          )}
          Télécharger l&apos;export
        </Button>

        {message && (
          <p className="text-sm text-muted-foreground" role="status">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default DataExporter;
