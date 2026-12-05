"use client";

import { useState } from "react";
import { Circle, Hexagon, Route, Trash2 } from "lucide-react";
import { GeospatialEditorMapWrapper } from "@/components/maps/GeospatialEditorMapWrapper";
import type { LatLng } from "@/components/maps/GeospatialMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAppContent } from "@/hooks/useAppContent";
import { cn } from "@/lib/utils";

export type ZoneRestriction = "sortie" | "entree";

export interface GeospatialFormState {
  zoneActive: boolean;
  zoneType: "cercle" | "polygone";
  centre?: LatLng;
  rayonMetres: number;
  polygonePoints: LatLng[];
  zoneRestriction: ZoneRestriction;
  trajetActive: boolean;
  trajetPoints: LatLng[];
  toleranceMetres: number;
  trajetNom: string;
}

interface GeospatialParameterEditorProps<T extends GeospatialFormState = GeospatialFormState> {
  form: T;
  setForm: React.Dispatch<React.SetStateAction<T>>;
  errors: Record<string, string | undefined>;
  disabled?: boolean;
}

function formatCoords(point?: LatLng) {
  if (!point) return "—";
  const latDir = point.lat >= 0 ? "N" : "S";
  const lngDir = point.lng >= 0 ? "E" : "W";
  return `${Math.abs(point.lat).toFixed(4)}° ${latDir}, ${Math.abs(point.lng).toFixed(4)}° ${lngDir}`;
}

export function GeospatialParameterEditor<T extends GeospatialFormState>({
  form,
  setForm,
  errors,
  disabled = false,
}: GeospatialParameterEditorProps<T>) {
  const geo = useAppContent().objects.parameters.geospatial;
  const [editTarget, setEditTarget] = useState<"zone" | "trajet">("zone");

  const mapMode = !form.zoneActive && form.trajetActive
    ? "trajet"
    : form.zoneActive && form.trajetActive
      ? editTarget === "zone"
        ? form.zoneType
        : "trajet"
      : form.zoneActive
        ? form.zoneType
        : form.trajetActive
          ? "trajet"
          : "view";

  function handleMapClick(point: LatLng) {
    if (disabled) return;

    if (form.zoneActive && (!form.trajetActive || editTarget === "zone")) {
      if (form.zoneType === "cercle") {
        setForm((prev) => ({ ...prev, centre: point }));
        return;
      }
      setForm((prev) => ({
        ...prev,
        polygonePoints: [...prev.polygonePoints, point],
      }));
      return;
    }

    if (form.trajetActive) {
      setForm((prev) => ({
        ...prev,
        trajetPoints: [...prev.trajetPoints, point],
      }));
    }
  }

  const showSharedMap = form.zoneActive || form.trajetActive;
  const polygonMinRequired =
    form.polygonePoints.length > 0 && form.polygonePoints.length < 3;

  return (
    <div className="space-y-5">
      {showSharedMap && (
        <div className="space-y-2">
          {form.zoneActive && form.trajetActive && (
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant={editTarget === "zone" ? "default" : "outline"}
                className="h-7 text-xs"
                onClick={() => setEditTarget("zone")}
              >
                {geo.editZone}
              </Button>
              <Button
                type="button"
                size="sm"
                variant={editTarget === "trajet" ? "default" : "outline"}
                className="h-7 text-xs"
                onClick={() => setEditTarget("trajet")}
              >
                {geo.editRoute}
              </Button>
            </div>
          )}
          <GeospatialEditorMapWrapper
            mode={mapMode}
            centre={form.centre}
            rayonMetres={form.rayonMetres}
            polygonePoints={form.polygonePoints}
            trajetPoints={form.trajetPoints}
            onMapClick={handleMapClick}
            hauteur={280}
          />
        </div>
      )}

      <div className="rounded-xl border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-sm">{geo.zoneTitle}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{geo.zoneDesc}</p>
          </div>
          <Switch
            checked={form.zoneActive}
            onCheckedChange={(checked) =>
              setForm((prev) => ({
                ...prev,
                zoneActive: checked === true,
                trajetActive: checked === true ? false : prev.trajetActive,
              }))
            }
            disabled={disabled}
          />
        </div>

        {form.zoneActive && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { type: "cercle" as const, icon: Circle, label: geo.circle },
                  { type: "polygone" as const, icon: Hexagon, label: geo.polygon },
                ] as const
              ).map(({ type, icon: Icon, label }) => (
                <button
                  key={type}
                  type="button"
                  disabled={disabled}
                  onClick={() => setForm((prev) => ({ ...prev, zoneType: type }))}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border-2 p-3 text-xs transition-colors",
                    form.zoneType === type
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {label}
                </button>
              ))}
            </div>

            {form.zoneType === "cercle" && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {geo.center} : {formatCoords(form.centre)}
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="geo-rayon">
                    {geo.radiusKm(Math.round(form.rayonMetres / 1000))}
                  </Label>
                  <div className="flex items-center gap-3">
                    <input
                      id="geo-rayon-range"
                      type="range"
                      min={10}
                      max={500000}
                      step={10}
                      value={form.rayonMetres}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rayonMetres: Number(e.target.value),
                        }))
                      }
                      disabled={disabled}
                      className="flex-1 accent-primary"
                    />
                    <Input
                      id="geo-rayon"
                      type="number"
                      min={10}
                      max={500000}
                      value={form.rayonMetres}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          rayonMetres: Math.min(
                            500000,
                            Math.max(10, Number(e.target.value) || 10)
                          ),
                        }))
                      }
                      disabled={disabled}
                      className="w-24 h-8 text-xs"
                    />
                    <span className="text-xs text-muted-foreground">{geo.meters}</span>
                  </div>
                </div>
              </div>
            )}

            {form.zoneType === "polygone" && (
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {geo.pointsDefined(form.polygonePoints.length, polygonMinRequired)}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  disabled={disabled || form.polygonePoints.length === 0}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, polygonePoints: [] }))
                  }
                >
                  <Trash2 className="size-3" />
                  {geo.clear}
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label>{geo.restrictionType}</Label>
              <div className="space-y-2">
                {(
                  [
                    {
                      value: "sortie" as const,
                      label: geo.exitForbidden.label,
                      desc: geo.exitForbidden.desc,
                    },
                    {
                      value: "entree" as const,
                      label: geo.entryForbidden.label,
                      desc: geo.entryForbidden.desc,
                    },
                  ] as const
                ).map(({ value, label, desc }) => (
                  <label
                    key={value}
                    className={cn(
                      "flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 text-sm",
                      form.zoneRestriction === value && "border-primary bg-primary/5"
                    )}
                  >
                    <input
                      type="radio"
                      name="zone-restriction"
                      value={value}
                      checked={form.zoneRestriction === value}
                      onChange={() =>
                        setForm((prev) => ({ ...prev, zoneRestriction: value }))
                      }
                      disabled={disabled}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-medium">{label}</span>
                      <span className="block text-xs text-muted-foreground">{desc}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {errors.zone && (
              <p className="text-xs text-destructive">{errors.zone}</p>
            )}
          </div>
        )}
      </div>

      <div className="rounded-xl border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-sm flex items-center gap-1.5">
              <Route className="size-4" aria-hidden />
              {geo.routeTitle}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">{geo.routeDesc}</p>
          </div>
          <Switch
            checked={form.trajetActive}
            onCheckedChange={(checked) =>
              setForm((prev) => ({
                ...prev,
                trajetActive: checked === true,
                zoneActive: checked === true ? false : prev.zoneActive,
              }))
            }
            disabled={disabled}
          />
        </div>

        {form.trajetActive && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="trajet-nom">
                {geo.routeName} <span className="text-destructive">*</span>
              </Label>
              <Input
                id="trajet-nom"
                placeholder={geo.routeNamePlaceholder}
                value={form.trajetNom}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, trajetNom: e.target.value }))
                }
                disabled={disabled}
                maxLength={100}
              />
              {errors.trajetNom && (
                <p className="text-xs text-destructive">{errors.trajetNom}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="trajet-tolerance">{geo.tolerance}</Label>
              <Input
                id="trajet-tolerance"
                type="number"
                min={10}
                value={form.toleranceMetres}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    toleranceMetres: Math.max(10, Number(e.target.value) || 10),
                  }))
                }
                disabled={disabled}
                className="h-8"
              />
              <p className="text-xs text-muted-foreground">
                {geo.toleranceHint(form.toleranceMetres)}
              </p>
            </div>

            {form.trajetPoints.length > 0 && (
              <ul className="space-y-1.5 max-h-32 overflow-y-auto text-xs">
                {form.trajetPoints.map((p, i) => (
                  <li
                    key={`${p.lat}-${p.lng}-${i}`}
                    className="flex items-center justify-between rounded border px-2 py-1.5"
                  >
                    <span>
                      {i === 0
                        ? geo.departure
                        : i === form.trajetPoints.length - 1
                          ? geo.destination
                          : geo.waypoint(i + 1)}{" "}
                      — {formatCoords(p)}
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          trajetPoints: prev.trajetPoints.filter((_, j) => j !== i),
                        }))
                      }
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {errors.trajet && (
              <p className="text-xs text-destructive">{errors.trajet}</p>
            )}
          </div>
        )}
      </div>

      {!form.zoneActive && !form.trajetActive && errors.sections && (
        <p className="text-xs text-destructive">{errors.sections}</p>
      )}
    </div>
  );
}

export default GeospatialParameterEditor;
