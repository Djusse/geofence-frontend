"use client";

/** ObjectOverview — l'état actuel d'un objet : où il est, ses dernières valeurs et ses alertes récentes. */

import { useMemo } from "react";
import { ArrowRight, BellOff, CheckCircle2, ListPlus, Smartphone, TriangleAlert, type LucideIcon } from "lucide-react";
import { GeospatialMapWrapper } from "@/components/maps/GeospatialMapWrapper";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/useNow";
import { usePermissions } from "@/hooks/usePermissions";
import { intlLocale, tr } from "@/i18n/tr";
import { positionDe, zonesDe } from "@/lib/geo-measures";
import { capteurDe, estSimulee, resumeAlerte } from "@/lib/measure-form";
import { etatMesure, ilYA } from "@/lib/measure-state";
import type { MesureApi } from "@/lib/measurements-service";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store";
import type { MonitoredObject } from "@/store/slices/objectsSlice";
import { TypeParametre, type Parametre } from "@/types/objects";
import { IconeMesure, MentionSimulee } from "./measure/catalogue";
import { ObjectGallery } from "./ObjectGallery";

export function ObjectOverview({ object, mesures, dernieres, telephone, onOuvrir, onHistorique }: {
  object: MonitoredObject;
  mesures: Parametre[];
  dernieres: MesureApi[] | null;
  telephone: boolean;
  onOuvrir: (onglet: "parameters" | "device" | "alerts") => void;
  onHistorique: (parametreId: string) => void;
}) {
  const { isParticulier } = usePermissions();
  const maintenant = useNow();
  const toutesAlertes = useAppSelector((state) => state.alerts.items);
  const alertes = useMemo(
    () => toutesAlertes.filter((a) => a.objectId === object.id).sort((a, b) => b.triggeredAt.localeCompare(a.triggeredAt)).slice(0, 4),
    [toutesAlertes, object.id],
  );
  const valeurs = new Map((dernieres ?? []).map((m) => [m.parametreId, m]));
  const jamaisRecu = dernieres !== null && dernieres.length === 0 && !object.lastMeasurementAt;

  const lieu = mesures.find((p) => p.type === TypeParametre.GEOSPATIAL);
  const position = lieu ? positionDe(valeurs.get(lieu.id)?.valeur) ?? undefined : undefined;
  const plan = useMemo(() => zonesDe(lieu), [lieu]);
  const carte = lieu && (position || plan.zones.length + plan.routes.length > 0);

  const date = (iso: string) => new Date(iso).toLocaleDateString(intlLocale(), { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-6">
        {mesures.length === 0 ? (
          <ProchaineEtape icone={ListPlus} titre={tr("Choisissez ce qu'il faut surveiller")}
            texte={tr("Position, vitesse, température… et les limites à ne pas dépasser.")}
            action={tr("Ajouter une mesure")} onClick={() => onOuvrir("parameters")} />
        ) : jamaisRecu && (
          <ProchaineEtape icone={Smartphone}
            titre={telephone ? tr("Connectez le téléphone") : tr("En attente du capteur")}
            texte={telephone ? tr("Scannez le QR code avec l'application mobile : les valeurs s'afficheront ici.")
              : tr("Ses valeurs s'afficheront ici dès son premier envoi.")}
            action={telephone ? tr("Afficher le QR code") : tr("Voir l'appareil")} onClick={() => onOuvrir("device")} />
        )}

        {carte && (
          <GeospatialMapWrapper position={position} zones={plan.zones} routes={plan.routes} hauteur={320} />
        )}

        {mesures.length > 0 && (
          <ul className="grid gap-3 sm:grid-cols-2">
            {mesures.map((p) => (
              <Mesure key={p.id} mesure={p} recue={valeurs.get(p.id)} chargement={dernieres === null} maintenant={maintenant}
                simulee={telephone && estSimulee(p)} onClick={() => onHistorique(p.id)} />
            ))}
          </ul>
        )}
      </div>

      <aside className="space-y-6">
        <section className="rounded-2xl border bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#061939]">{tr("Alertes récentes")}</h2>
            {alertes.length > 0 && <Button variant="link" size="sm" className="h-auto p-0" onClick={() => onOuvrir("alerts")}>{tr("Tout voir")}</Button>}
          </div>
          {alertes.length === 0 ? (
            <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground"><BellOff className="size-4 shrink-0" aria-hidden />{tr("Aucune alerte")}</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {alertes.map((a) => (
                <li key={a.id} className="flex gap-2.5 text-sm">
                  <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", a.isRead ? "bg-slate-300" : "bg-[#f35704]")} />
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-[#061939]">{a.message}</p>
                    <p className="text-xs text-muted-foreground">{ilYA(a.triggeredAt, maintenant)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <ObjectGallery photos={object.photos ?? []} nom={object.name} />

        <div className="space-y-2 px-1 text-sm">
          {object.description && <p className="whitespace-pre-line text-[#061939]">{object.description}</p>}
          <p className="text-xs text-muted-foreground">
            {!isParticulier && object.type ? `${object.type} · ` : ""}{tr("Ajouté le {0}", date(object.createdAt))}
          </p>
        </div>
      </aside>
    </div>
  );
}

function Mesure({ mesure, recue, chargement, maintenant, simulee, onClick }: {
  mesure: Parametre; recue?: MesureApi; chargement: boolean; maintenant: number; simulee: boolean; onClick: () => void;
}) {
  const etat = recue && etatMesure(mesure, recue.valeur);
  return (
    <li>
      <button type="button" onClick={onClick} title={tr("Voir l'historique")}
        className="flex h-full w-full flex-col gap-3 rounded-2xl border bg-white p-4 text-left transition-colors outline-none hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex w-full items-center gap-3">
          <IconeMesure type={mesure.type} capteur={capteurDe(mesure)} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#061939]">{mesure.nom}</span>
          {simulee && <MentionSimulee />}
        </span>
        <span className="block">
          {etat ? (
            <span className={cn("font-semibold tracking-tight text-[#061939]", mesure.type === TypeParametre.NUMERIQUE ? "text-3xl" : "text-2xl")}>
              {etat.texte}{etat.unite && <span className="ml-1 text-base font-normal text-muted-foreground">{etat.unite}</span>}
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">{chargement ? tr("Chargement…") : tr("Aucune valeur reçue")}</span>
          )}
        </span>
        <span className="mt-auto flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {etat?.verdict && (
            <span className={cn("inline-flex items-center gap-1 font-medium", etat.verdict.alerte ? "text-[#c44203]" : "text-emerald-700")}>
              {etat.verdict.alerte ? <TriangleAlert className="size-3.5" aria-hidden /> : <CheckCircle2 className="size-3.5" aria-hidden />}
              {etat.verdict.libelle}
            </span>
          )}
          {recue ? <span>{ilYA(recue.timestamp, maintenant)}</span> : <span>{resumeAlerte(mesure)}</span>}
        </span>
      </button>
    </li>
  );
}

function ProchaineEtape({ icone: Icone, titre, texte, action, onClick }: {
  icone: LucideIcon; titre: string; texte: string; action: string; onClick: () => void;
}) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-[#061939] p-5 text-white sm:flex-row sm:items-center">
      <Icone className="size-7 shrink-0 text-white/70" aria-hidden />
      <div className="min-w-0 flex-1">
        <h2 className="font-semibold">{titre}</h2>
        <p className="text-sm text-white/75">{texte}</p>
      </div>
      <Button size="lg" onClick={onClick} className="shrink-0 bg-white text-[#061939] hover:bg-white/90">
        {action}<ArrowRight aria-hidden />
      </Button>
    </section>
  );
}
