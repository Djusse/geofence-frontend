"use client";

import { useState, useMemo } from "react";
import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LazyTimeSeriesChart } from "@/components/charts/LazyTimeSeriesChart";
import { useThrottledValue } from "@/hooks/useThrottledValue";
import { GeospatialMapWrapper } from "@/components/maps/GeospatialMapWrapper";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre, TypeRegleAlerte } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";

export type PeriodeHistorique = "1h" | "24h" | "7j" | "30j";

const PERIODE_STEPS: Record<PeriodeHistorique, { points: number; stepMs: number }> = {
  "1h": { points: 12, stepMs: 5 * 60_000 },
  "24h": { points: 24, stepMs: 3600_000 },
  "7j": { points: 7 * 24, stepMs: 3600_000 },
  "30j": { points: 30, stepMs: 86400_000 },
};

function genererMesuresMock(
  paramId: string,
  periode: PeriodeHistorique
): { timestamp: string; valeur: number }[] {
  const { points, stepMs } = PERIODE_STEPS[periode];
  const now = Date.now();
  const baseValue =
    paramId === "param-1-1"
      ? 2.5
      : paramId === "param-2-1"
        ? 52.0
        : paramId === "param-3-1"
          ? 38.0
          : paramId === "param-4-1"
            ? -17.5
            : 10.0;

  const result: { timestamp: string; valeur: number }[] = [];
  for (let i = points; i >= 0; i--) {
    const ts = new Date(now - i * stepMs).toISOString();
    let val = baseValue + Math.sin(i / 3) * 1.5 + (Math.random() - 0.5) * 0.5;
    if (i <= 2) {
      if (paramId === "param-1-1") val += 5.0;
      if (paramId === "param-2-1") val += 5.0;
      if (paramId === "param-3-1") val -= 9.0;
      if (paramId === "param-4-1") val += 5.0;
    }
    result.push({ timestamp: ts, valeur: parseFloat(val.toFixed(2)) });
  }
  return result;
}

export function MeasurementHistoryPanel({ object }: { object: MonitoredObject }) {
  const mh = useAppContent().objects.measurementHistory;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const parametres = object.parametres ?? [];
  const initialParam = parametres[0]?.id ?? "none";
  const [selectedParamId, setSelectedParamId] = useState<string>(initialParam);
  const [periode, setPeriode] = useState<PeriodeHistorique>("24h");

  const selectedParam = parametres.find((p) => p.id === selectedParamId);

  const mesuresBrutes = useMemo(() => {
    if (!selectedParamId || selectedParamId === "none") return [];
    return genererMesuresMock(selectedParamId, periode);
  }, [selectedParamId, periode]);

  const mesures = useThrottledValue(mesuresBrutes, 400);

  const mapPosition = { lat: 48.7589, lng: 2.3522 };
  const mockPath = [
    { lat: 48.8566, lng: 2.3522 },
    { lat: 48.8315, lng: 2.3411 },
    { lat: 48.8055, lng: 2.3355 },
    { lat: 48.782, lng: 2.3488 },
    { lat: 48.7589, lng: 2.3522 },
  ];
  const mockZones = [
    {
      type: "cercle" as const,
      centre: { lat: 48.7589, lng: 2.3522 },
      rayon: 600,
      nom: "Entrepôt Rungis",
      interdite: false,
    },
  ];
  const mockRoutes = [{ nom: "Route logistique Sud", points: mockPath, tolerance: 50 }];

  const refSeuils = useMemo(() => {
    if (!selectedParam || selectedParam.type !== TypeParametre.NUMERIQUE) return [];
    const rules = "regles" in selectedParam ? selectedParam.regles : [];
    return rules
      .filter(
        (r) =>
          (r.type as string) === "SEUIL_SIMPLE" || r.type === TypeRegleAlerte.SEUIL_SIMPLE
      )
      .map((r) => {
        const sr = r as { valeur: number; direction: string; severite: string };
        return {
          valeur: sr.valeur,
          direction: sr.direction as "min" | "max",
          severite: sr.severite as "avertissement" | "critique",
          label: `${sr.severite === "critique" ? mh.thresholdCritical : mh.thresholdWarning} (${sr.valeur})`,
        };
      });
  }, [selectedParam, mh.thresholdCritical, mh.thresholdWarning]);

  if (parametres.length === 0) {
    return (
      <Card className="py-12">
        <div className="flex flex-col items-center gap-3 text-center text-muted-foreground">
          <Activity className="size-10 opacity-30" />
          <p className="text-sm font-medium">{mh.emptyTitle}</p>
          <p className="text-xs max-w-xs">{mh.emptyDesc}</p>
        </div>
      </Card>
    );
  }

  const stats =
    mesures.length > 0
      ? {
          min: Math.min(...mesures.map((m) => m.valeur)),
          max: Math.max(...mesures.map((m) => m.valeur)),
          moy: mesures.reduce((s, m) => s + m.valeur, 0) / mesures.length,
        }
      : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-semibold">{mh.title}</CardTitle>
              <CardDescription className="text-xs">{mh.description}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border p-0.5 bg-muted/30">
                {(Object.keys(PERIODE_STEPS) as PeriodeHistorique[]).map((p) => (
                  <Button
                    key={p}
                    type="button"
                    variant={periode === p ? "secondary" : "ghost"}
                    size="sm"
                    className="h-7 px-2.5 text-xs"
                    onClick={() => setPeriode(p)}
                  >
                    {mh.periods[p]}
                  </Button>
                ))}
              </div>
              <Select
                value={selectedParamId}
                onValueChange={(val) => {
                  if (val) setSelectedParamId(val);
                }}
              >
                <SelectTrigger className="w-[200px] h-8 text-xs">
                  <SelectValue placeholder={mh.parameterPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {parametres.map((p) => (
                    <SelectItem key={p.id} value={p.id} className="text-xs">
                      {p.nom}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {stats && selectedParam?.type === TypeParametre.NUMERIQUE && (
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-muted-foreground">
              <span>
                {mh.min} : <strong className="text-foreground">{stats.min.toFixed(2)}</strong>
              </span>
              <span>
                {mh.max} : <strong className="text-foreground">{stats.max.toFixed(2)}</strong>
              </span>
              <span>
                {mh.avg} : <strong className="text-foreground">{stats.moy.toFixed(2)}</strong>
              </span>
              <span>{mh.points(mesures.length)}</span>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {selectedParam?.type === TypeParametre.NUMERIQUE && (
            <LazyTimeSeriesChart
              mesures={mesures}
              seuils={refSeuils}
              unite={"unite" in selectedParam ? selectedParam.unite : undefined}
              couleur="#061939"
            />
          )}

          {selectedParam?.type === TypeParametre.GEOSPATIAL && (
            <GeospatialMapWrapper
              position={mapPosition}
              historiquePositions={mockPath}
              zones={mockZones}
              routes={mockRoutes}
            />
          )}

          {selectedParam?.type === TypeParametre.CHAINE && (
            <div className="rounded-lg border overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="bg-muted text-muted-foreground text-xs uppercase">
                  <tr>
                    <th className="p-3">{mh.timestamp}</th>
                    <th className="p-3">{mh.value}</th>
                    <th className="p-3">{mh.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {mesures.slice(-10).reverse().map((m, i) => (
                    <tr key={i}>
                      <td className="p-3 text-xs text-muted-foreground">
                        {new Date(m.timestamp).toLocaleString(intl)}
                      </td>
                      <td className="p-3 font-semibold text-xs">
                        {m.valeur > 10 ? "ACTIF" : "NORMAL"}
                      </td>
                      <td className="p-3">
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-[#f35704]/10 text-[#e04e03] border-[#f35704]/20"
                        >
                          {mh.compliant}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default MeasurementHistoryPanel;
