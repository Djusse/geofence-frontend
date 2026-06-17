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
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

const PERIODE_IDS = ["24h", "7d", "30d"] as const;
const PERIODE_HOURS: Record<(typeof PERIODE_IDS)[number], number> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
};

export interface DataExporterProps {
  objects: MonitoredObject[];
}

export function DataExporter({ objects }: DataExporterProps) {
  const e = useAppContent().reports.export;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);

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

  const uniqueObjects = useMemo(() => {
    const map = new Map<string, MonitoredObject>();
    objects.forEach(o => map.set(o.id, o));
    return Array.from(map.values());
  }, [objects]);

  const plageDate = useMemo(() => {
    const heures = PERIODE_HOURS[periode as (typeof PERIODE_IDS)[number]] ?? PERIODE_HOURS["7d"];
    const fin = new Date();
    const debut = new Date(fin.getTime() - heures * 3600_000);
    return { debut: debut.toISOString(), fin: fin.toISOString() };
  }, [periode]);

  function toggleParam(id: string) {
    setParamIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function handleExport() {
    if (paramIds.length === 0) {
      setMessage(e.errors.selectParameter);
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
            ? e.sampled(result.mesures.length, result.total, result.limiteAppliquee)
            : e.truncated(result.mesures.length, result.total, result.limiteAppliquee)
        );
      }

      exporterEtTelecharger(result.mesures, format, "geofence-mesures");
      setMessage(e.success(result.mesures.length, format.toUpperCase()));
    } catch {
      setMessage(e.errors.exportFailed);
    } finally {
      setIsExporting(false);
    }
  }

  if (objects.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          {e.empty}
        </CardContent>
      </Card>
    );
  }

  const exportLimit = exportService.obtenirLimiteExport().toLocaleString(intl);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Download className="size-4" aria-hidden />
          {e.title}
        </CardTitle>
        <CardDescription className="text-xs">{e.description(exportLimit)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{e.object}</Label>
            <Select value={objetId} onValueChange={(v) => { if (v) { setObjetId(v); setParamIds([]); } }}>
              <SelectTrigger>
                <SelectValue placeholder={e.objectPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                {uniqueObjects.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{e.period}</Label>
            <Select value={periode} onValueChange={(v) => v && setPeriode(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PERIODE_IDS.map((id) => (
                  <SelectItem key={id} value={id}>
                    {e.periods[id]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>{e.parameters}</Label>
          <div className="flex flex-wrap gap-2">
            {parametres.length === 0 ? (
              <p className="text-xs text-muted-foreground">{e.noParameters}</p>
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
                    (
                    {p.type === TypeParametre.NUMERIQUE
                      ? e.paramTypes.numeric
                      : p.type === TypeParametre.GEOSPATIAL
                        ? e.paramTypes.geospatial
                        : e.paramTypes.string}
                    )
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{e.format}</Label>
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
              {e.sampling}
            </label>
          </div>
        </div>

        {avertissement && (
          <Alert>
            <AlertTitle className="text-sm">{e.limitTitle}</AlertTitle>
            <AlertDescription className="text-xs">{avertissement}</AlertDescription>
          </Alert>
        )}

        <Button onClick={() => void handleExport()} disabled={isExporting} className="gap-1.5">
          {isExporting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Download className="size-4" aria-hidden />
          )}
          {e.download}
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
