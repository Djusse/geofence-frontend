"use client";

import { useState } from "react";
import { Circle, Hexagon, Route, Trash2 } from "lucide-react";
import { GeospatialEditorMapWrapper } from "@/components/maps/GeospatialEditorMapWrapper";
import type { LatLng } from "@/components/maps/GeospatialMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  const lngDir = point.lng >= 0 ? "E" : "O";
  return `${Math.abs(point.lat).toFixed(4)}° ${latDir}, ${Math.abs(point.lng).toFixed(4)}° ${lngDir}`;
}

export function GeospatialParameterEditor<T extends GeospatialFormState>({
  form,
  setForm,
  errors,
  disabled = false,
}: GeospatialParameterEditorProps<T>) {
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
                Éditer la zone
              </Button>
              <Button
                type="button"
                size="sm"
                variant={editTarget === "trajet" ? "default" : "outline"}
                className="h-7 text-xs"
                onClick={() => setEditTarget("trajet")}
              >
                Éditer le trajet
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

      {/* Section A — Zone */}
      <div className="rounded-xl border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-sm">Zone géographique</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Définir une zone d&apos;alerte (cercle ou polygone)
            </p>
          </div>
          <Switch
            checked={form.zoneActive}
            onCheckedChange={(checked) =>
              setForm((prev) => ({ ...prev, zoneActive: checked === true }))
            }
            disabled={disabled}
          />
        </div>

        {form.zoneActive && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { type: "cercle" as const, icon: Circle, label: "Cercle" },
                  { type: "polygone" as const, icon: Hexagon, label: "Polygone" },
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
                  Centre : {formatCoords(form.centre)}
                </p>
                <div className="space-y-1.5">
                  <Label htmlFor="geo-rayon">
                    Rayon ({Math.round(form.rayonMetres / 1000)} km)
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
                    <span className="text-xs text-muted-foreground">m</span>
                  </div>
                </div>
              </div>
            )}

            {form.zoneType === "polygone" && (
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">
                  {form.polygonePoints.length} point
                  {form.polygonePoints.length !== 1 ? "s" : ""} défini
                  {form.polygonePoints.length !== 1 ? "s" : ""}
                  {form.polygonePoints.length > 0 && form.polygonePoints.length < 3
                    ? " (minimum 3 requis)"
                    : ""}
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
                  Effacer
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label>Type de restriction</Label>
              <div className="space-y-2">
                {(
                  [
                    {
                      value: "sortie" as const,
                      label: "Interdite de sortie",
                      desc: "L'objet ne doit pas quitter cette zone",
                    },
                    {
                      value: "entree" as const,
                      label: "Interdite d'entrée",
                      desc: "L'objet ne doit pas entrer dans cette zone",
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

      {/* Section B — Trajet */}
      <div className="rounded-xl border p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-medium text-sm flex items-center gap-1.5">
              <Route className="size-4" aria-hidden />
              Trajet prédéfini
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Définir un itinéraire attendu avec points de passage
            </p>
          </div>
          <Switch
            checked={form.trajetActive}
            onCheckedChange={(checked) =>
              setForm((prev) => ({ ...prev, trajetActive: checked === true }))
            }
            disabled={disabled}
          />
        </div>

        {form.trajetActive && (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="trajet-nom">
                Nom du trajet <span className="text-destructive">*</span>
              </Label>
              <Input
                id="trajet-nom"
                placeholder="Ex : Trajet Yaoundé - Douala"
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
              <Label htmlFor="trajet-tolerance">Tolérance de proximité (m)</Label>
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
                L&apos;objet doit passer à moins de {form.toleranceMetres} m de chaque
                point.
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
                        ? "Départ"
                        : i === form.trajetPoints.length - 1
                          ? "Destination ★"
                          : `Point ${i + 1}`}{" "}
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
