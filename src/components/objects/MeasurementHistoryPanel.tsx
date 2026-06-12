"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Activity, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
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
import type { ZoneConfig, RouteConfig } from "@/components/maps/GeospatialMap";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre, TypeRegleAlerte } from "@/types/objects";
import { useAppContent } from "@/hooks/useAppContent";
import { useI18n } from "@/contexts/I18nProvider";
import { toIntlLocale } from "@/lib/locale-format";
import measurementsService from "@/lib/measurements-service";
import type {
  MesureNumerique,
  MesureChaine,
  MesureApi,
} from "@/lib/measurements-service";

export type PeriodeHistorique = "1h" | "24h" | "7j" | "30j";

export function MeasurementHistoryPanel({
  object,
}: {
  object: MonitoredObject;
}) {
  const mh = useAppContent().objects.measurementHistory;
  const { locale } = useI18n();
  const intl = toIntlLocale(locale);
  const parametres = object.parametres ?? [];
  const initialParam = parametres[0]?.id ?? "none";

  const [selectedParamId, setSelectedParamId] = useState<string>(initialParam);
  const [periode, setPeriode] = useState<PeriodeHistorique>("24h");

  // Measurement data state
  const [mesuresNumeriques, setMesuresNumeriques] = useState<MesureNumerique[]>(
    [],
  );
  const [mesuresChaine, setMesuresChaine] = useState<MesureChaine[]>([]);
  const [mesuresGeo, setMesuresGeo] = useState<MesureApi[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedParam = parametres.find((p) => p.id === selectedParamId);

  // Load measurements from backend whenever param or period changes
  const loadMeasurements = useCallback(async () => {
    if (!selectedParamId || selectedParamId === "none" || !selectedParam)
      return;

    setIsLoading(true);
    setError(null);

    try {
      if (selectedParam.type === TypeParametre.NUMERIQUE) {
        const data = await measurementsService.listerMesuresNumeriques(
          object.id,
          selectedParamId,
          periode,
        );
        setMesuresNumeriques(data);
      } else if (selectedParam.type === TypeParametre.CHAINE) {
        const data = await measurementsService.listerMesuresChaine(
          object.id,
          selectedParamId,
          periode,
        );
        setMesuresChaine(data);
      } else if (selectedParam.type === TypeParametre.GEOSPATIAL) {
        const data = await measurementsService.listerMesuresGeospatiales(
          object.id,
          selectedParamId,
          periode,
        );
        setMesuresGeo(data);
      }
    } catch {
      setError(mh.loadError ?? "Impossible de charger l'historique.");
    } finally {
      setIsLoading(false);
    }
  }, [object.id, selectedParamId, selectedParam, periode, mh.loadError]);

  useEffect(() => {
    void loadMeasurements();
  }, [loadMeasurements]);

  // Reset selected param when parametres change
  useEffect(() => {
    if (
      parametres.length > 0 &&
      !parametres.find((p) => p.id === selectedParamId)
    ) {
      setSelectedParamId(parametres[0].id);
    }
  }, [parametres, selectedParamId]);

  const mesuresThrottled = useThrottledValue(mesuresNumeriques, 400);

  // Threshold reference lines from the parameter's rules
  const refSeuils = useMemo(() => {
    if (!selectedParam || selectedParam.type !== TypeParametre.NUMERIQUE)
      return [];
    const rules = "regles" in selectedParam ? selectedParam.regles : [];
    return rules
      .filter(
        (r) =>
          (r.type as string) === "SEUIL_SIMPLE" ||
          r.type === TypeRegleAlerte.SEUIL_SIMPLE,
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

  // Parse geospatial path from measurements
  const geoPath = useMemo(() => {
    return mesuresGeo
      .map((m) => {
        try {
          const parsed =
            typeof m.valeur === "string" ? JSON.parse(m.valeur) : m.valeur;
            
          // The backend stores the raw JSON as a map: { [parameterName]: { lat, lng } }
          // We extract the actual data from the first value of the map if needed
          let data = parsed;
          if (
            parsed && 
            typeof parsed === "object" && 
            !parsed.lat && 
            !parsed.position && 
            Object.values(parsed).length === 1
          ) {
             data = Object.values(parsed)[0];
          }

          if (data?.position?.coordinates) {
            const [lng, lat] = data.position.coordinates;
            return { lat, lng };
          }
          // Try direct lat/lng format
          if (data?.lat != null && data?.lng != null) {
            return { lat: data.lat, lng: data.lng };
          }
        } catch {
          // ignore parse errors
        }
        return null;
      })
      .filter((p): p is { lat: number; lng: number } => p !== null);
  }, [mesuresGeo]);

  // Parse geospatial zones and routes from the selected parameter configuration
  const mapConfig = useMemo(() => {
    if (!selectedParam || selectedParam.type !== TypeParametre.GEOSPATIAL) {
      return { zones: [], routes: [] };
    }

    const config =
      "configuration" in selectedParam ? selectedParam.configuration : null;
    if (!config) return { zones: [], routes: [] };

    const zones: ZoneConfig[] = [];
    const routes: RouteConfig[] = [];

    // Map circular zones
    if (config.zonesCercle) {
      for (const z of config.zonesCercle) {
        if (!z.estActive) continue;
        const [lng, lat] = z.centre.coordinates;
        const isForbidden =
          z.regles?.some(
            (r) => r.type === "ENTREE" || r.type === "INTERIEUR",
          ) ?? false;
        zones.push({
          type: "cercle",
          centre: { lat, lng },
          rayon: z.rayonMetres,
          nom: z.nom,
          interdite: isForbidden,
        });
      }
    }

    // Map polygonal zones
    if (config.zonesPolygone) {
      for (const z of config.zonesPolygone) {
        if (!z.estActive) continue;
        const points =
          z.polygone.coordinates[0]?.map(([lng, lat]) => ({ lat, lng })) ?? [];
        const isForbidden =
          z.regles?.some(
            (r) => r.type === "ENTREE" || r.type === "INTERIEUR",
          ) ?? false;
        zones.push({
          type: "polygone",
          points,
          nom: z.nom,
          interdite: isForbidden,
        });
      }
    }

    // Map routes
    if (config.trajetPredefini && config.trajetPredefini.estActive) {
      const tp = config.trajetPredefini;
      const points = tp.ligne.coordinates.map(([lng, lat]) => ({ lat, lng }));
      routes.push({
        nom: tp.nom,
        points,
        tolerance: tp.toleranceMetres,
      });
    }

    return { zones, routes };
  }, [selectedParam]);

  const lastGeoPosition =
    geoPath.length > 0 ? geoPath[geoPath.length - 1] : null;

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
    mesuresThrottled.length > 0 &&
    selectedParam?.type === TypeParametre.NUMERIQUE
      ? {
          min: Math.min(...mesuresThrottled.map((m) => m.valeur)),
          max: Math.max(...mesuresThrottled.map((m) => m.valeur)),
          moy:
            mesuresThrottled.reduce((s, m) => s + m.valeur, 0) /
            mesuresThrottled.length,
        }
      : null;

  const PERIODE_LABELS: Record<PeriodeHistorique, string> = {
    "1h": mh.periods?.["1h"] ?? "1h",
    "24h": mh.periods?.["24h"] ?? "24h",
    "7j": mh.periods?.["7j"] ?? "7j",
    "30j": mh.periods?.["30j"] ?? "30j",
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-sm font-semibold">
                {mh.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {mh.description}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Period selector */}
              <div className="flex rounded-lg border p-0.5 bg-muted/30">
                {(["1h", "24h", "7j", "30j"] as PeriodeHistorique[]).map(
                  (p) => (
                    <Button
                      key={p}
                      type="button"
                      variant={periode === p ? "secondary" : "ghost"}
                      size="sm"
                      className="h-7 px-2.5 text-xs"
                      onClick={() => setPeriode(p)}
                    >
                      {PERIODE_LABELS[p]}
                    </Button>
                  ),
                )}
              </div>
              {/* Parameter selector */}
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
              {/* Refresh button */}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => void loadMeasurements()}
                disabled={isLoading}
                aria-label="Actualiser"
              >
                <RefreshCw
                  className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </div>

          {/* Stats row */}
          {stats && (
            <div className="flex flex-wrap gap-3 pt-2 text-xs text-muted-foreground">
              <span>
                {mh.min} :{" "}
                <strong className="text-foreground">
                  {stats.min.toFixed(2)}
                </strong>
              </span>
              <span>
                {mh.max} :{" "}
                <strong className="text-foreground">
                  {stats.max.toFixed(2)}
                </strong>
              </span>
              <span>
                {mh.avg} :{" "}
                <strong className="text-foreground">
                  {stats.moy.toFixed(2)}
                </strong>
              </span>
              <span>{mh.points(mesuresThrottled.length)}</span>
            </div>
          )}
        </CardHeader>

        <CardContent>
          {/* Loading state */}
          {isLoading && (
            <div className="flex items-center justify-center py-16 text-muted-foreground gap-2">
              <Loader2 className="size-5 animate-spin" />
              <span className="text-sm">{mh.loading ?? "Chargement..."}</span>
            </div>
          )}

          {/* Error state */}
          {!isLoading && error && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertCircle className="size-8 text-destructive/60" />
              <p className="text-sm text-muted-foreground">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void loadMeasurements()}
              >
                <RefreshCw className="size-3.5 mr-1.5" />
                Réessayer
              </Button>
            </div>
          )}

          {/* Empty state */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.NUMERIQUE &&
            mesuresThrottled.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                <Activity className="size-8 opacity-30" />
                <p className="text-sm">
                  {mh.noData ?? "Aucune mesure sur cette période."}
                </p>
              </div>
            )}

          {/* Numeric chart */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.NUMERIQUE &&
            mesuresThrottled.length > 0 && (
              <LazyTimeSeriesChart
                mesures={mesuresThrottled}
                seuils={refSeuils}
                unite={
                  "unite" in selectedParam ? selectedParam.unite : undefined
                }
                couleur="#061939"
              />
            )}

          {/* Geospatial map */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.GEOSPATIAL && (
              <GeospatialMapWrapper
                position={lastGeoPosition ?? { lat: 0, lng: 0 }}
                historiquePositions={geoPath}
                zones={mapConfig.zones}
                routes={mapConfig.routes}
              />
            )}

          {/* String table */}
          {!isLoading &&
            !error &&
            selectedParam?.type === TypeParametre.CHAINE && (
              <>
                {mesuresChaine.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                    <Activity className="size-8 opacity-30" />
                    <p className="text-sm">
                      {mh.noData ?? "Aucune mesure sur cette période."}
                    </p>
                  </div>
                ) : (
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
                        {mesuresChaine
                          .slice(-20)
                          .reverse()
                          .map((m, i) => {
                            const cfg =
                              selectedParam && "configuration" in selectedParam
                                ? selectedParam.configuration
                                : null;
                            const isAlert =
                              cfg?.valeursDeclenchantes?.includes(m.valeur) ??
                              false;
                            return (
                              <tr key={i}>
                                <td className="p-3 text-xs text-muted-foreground">
                                  {new Date(m.timestamp).toLocaleString(intl)}
                                </td>
                                <td className="p-3 font-semibold text-xs font-mono">
                                  {m.valeur}
                                </td>
                                <td className="p-3">
                                  {isAlert ? (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] bg-destructive/10 text-destructive border-destructive/20"
                                    >
                                      Alerte
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="outline"
                                      className="text-[10px] bg-[#f35704]/10 text-[#e04e03] border-[#f35704]/20"
                                    >
                                      {mh.compliant}
                                    </Badge>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
        </CardContent>
      </Card>
    </div>
  );
}

export default MeasurementHistoryPanel;
