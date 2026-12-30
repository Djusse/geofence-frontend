"use client";

/** ZoneAlert — choisir sur la carte la zone ou le trajet à surveiller. */

import { useState, useSyncExternalStore } from "react";
import { Circle, LocateFixed, PenLine, Route, Undo2 } from "lucide-react";
import { tr } from "@/i18n/tr";
import { GeospatialEditorMapWrapper } from "@/components/maps/GeospatialEditorMapWrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDistance, type FormeZone, type MeasureForm, type Point } from "@/lib/measure-form";
import { Segments } from "./Segments";

/** Paliers du curseur : fins près de l'objet, larges au loin. */
const RAYONS = [50, 100, 150, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 20000, 50000, 100000, 200000, 500000];

const sansAbonnement = () => () => {};

export function ZoneAlert({ form, onChange, erreur, disabled }: {
  form: MeasureForm;
  onChange: (partiel: Partial<MeasureForm>) => void;
  erreur?: string;
  disabled: boolean;
}) {
  const [recherche, setRecherche] = useState(false);
  const [erreurPosition, setErreurPosition] = useState(false);
  // Les navigateurs ne donnent la position que sur une page sécurisée (HTTPS ou localhost).
  const localisable = useSyncExternalStore(
    sansAbonnement, () => window.isSecureContext && "geolocation" in navigator, () => false,
  );

  const formes: { value: FormeZone; label: React.ReactNode }[] = [
    { value: "cercle", label: <Option icone={Circle} texte={tr("Cercle")} /> },
    { value: "polygone", label: <Option icone={PenLine} texte={tr("Tracé libre")} /> },
    { value: "trajet", label: <Option icone={Route} texte={tr("Trajet")} /> },
    { value: "aucune", label: tr("Pas de zone") },
  ];

  function placer(p: Point) {
    if (disabled) return;
    if (form.forme === "cercle") onChange({ centre: p });
    if (form.forme === "polygone") onChange({ contour: [...form.contour, p] });
    if (form.forme === "trajet") onChange({ trajet: [...form.trajet, p] });
  }

  function deplacer(index: number, p: Point) {
    const remplacer = (liste: Point[]) => liste.map((q, i) => (i === index ? p : q));
    if (form.forme === "cercle") onChange({ centre: p });
    if (form.forme === "polygone") onChange({ contour: remplacer(form.contour) });
    if (form.forme === "trajet") onChange({ trajet: remplacer(form.trajet) });
  }

  function maPosition() {
    setRecherche(true);
    setErreurPosition(false);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setRecherche(false); onChange({ centre: { lat: coords.latitude, lng: coords.longitude } }); },
      () => { setRecherche(false); setErreurPosition(true); },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }

  const points = form.forme === "polygone" ? form.contour : form.trajet;
  const palier = RAYONS.findIndex((r) => r >= form.rayon);
  const autres = form.autresZones.zonesCercle.length + form.autresZones.zonesPolygone.length
    + (form.autresZones.trajetPredefini && form.forme !== "trajet" ? 1 : 0);

  return (
    <div className="space-y-4">
      <Segments label={tr("Zone à surveiller")} value={form.forme} options={formes} disabled={disabled} onChange={(forme) => onChange({ forme })} />

      {form.forme === "aucune" ? (
        <p className="text-sm text-muted-foreground">{tr("Sa position sera enregistrée, sans alerte.")}</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {form.forme === "cercle" ? tr("Cliquez sur la carte pour placer le centre.")
              : form.forme === "polygone" ? tr("Cliquez sur la carte pour placer les coins de la zone.")
                : tr("Cliquez sur la carte du départ à l'arrivée.")}
          </p>
          <div className="relative">
            <GeospatialEditorMapWrapper
              mode={form.forme}
              centre={form.forme === "cercle" ? form.centre : undefined}
              rayonMetres={form.rayon}
              polygonePoints={form.forme === "polygone" ? form.contour : []}
              trajetPoints={form.forme === "trajet" ? form.trajet : []}
              onMapClick={placer}
              onMovePoint={disabled ? undefined : deplacer}
              hauteur={300}
            />
            {form.forme === "cercle" && localisable && (
              <Button type="button" variant="ghost" size="sm" disabled={disabled || recherche} onClick={maPosition}
                className="absolute right-2 top-2 z-[1000] border-border bg-white shadow-sm">
                <LocateFixed aria-hidden />{recherche ? tr("Recherche…") : tr("Ma position")}
              </Button>
            )}
          </div>
          {erreurPosition && <p className="text-xs text-muted-foreground">{tr("Position introuvable. Cliquez sur la carte.")}</p>}
          {erreur && <p className="text-xs text-destructive" role="alert">{erreur}</p>}

          {form.forme === "cercle" && (
            <div className="space-y-1.5">
              <Label htmlFor="rayon">{tr("Rayon")} <span className="font-normal text-muted-foreground">{formatDistance(form.rayon)}</span></Label>
              <input id="rayon" type="range" min={0} max={RAYONS.length - 1} step={1}
                value={palier < 0 ? RAYONS.length - 1 : palier} aria-valuetext={formatDistance(form.rayon)}
                onChange={(e) => onChange({ rayon: RAYONS[Number(e.target.value)] })} disabled={disabled}
                className="w-full accent-[#f35704]" />
            </div>
          )}

          {form.forme !== "cercle" && points.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>{points.length === 1 ? tr("1 point placé") : tr("{0} points placés, déplaçables à la souris ou au doigt", points.length)}</span>
              <Button type="button" variant="ghost" size="sm" disabled={disabled}
                onClick={() => onChange(form.forme === "polygone" ? { contour: points.slice(0, -1) } : { trajet: points.slice(0, -1) })}>
                <Undo2 aria-hidden />{tr("Retirer le dernier point")}
              </Button>
            </div>
          )}

          {form.forme === "trajet" ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Label htmlFor="tolerance">{tr("M'alerter s'il s'éloigne de plus de")}</Label>
              <div className="relative">
                <Input id="tolerance" type="number" min={10} value={form.tolerance || ""} className="h-9 w-28 pr-8" disabled={disabled}
                  onChange={(e) => onChange({ tolerance: Number(e.target.value) })}
                  onBlur={() => onChange({ tolerance: Math.max(10, form.tolerance || 10) })} />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-muted-foreground" aria-hidden>m</span>
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>{tr("M'alerter")}</Label>
              <Segments label={tr("M'alerter")} value={form.sensZone} disabled={disabled} onChange={(sensZone) => onChange({ sensZone })}
                options={[
                  { value: "sortie", label: tr("Quand il sort de la zone") },
                  { value: "entree", label: tr("Quand il y entre") },
                ]} />
            </div>
          )}
          {autres > 0 && (
            <p className="text-xs text-muted-foreground">
              {autres === 1 ? tr("Une autre zone est aussi surveillée : elle est conservée.") : tr("{0} autres zones sont aussi surveillées : elles sont conservées.", autres)}
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Option({ icone: Icone, texte }: { icone: typeof Circle; texte: string }) {
  return <span className="inline-flex items-center gap-1.5"><Icone className="size-4" aria-hidden />{texte}</span>;
}
