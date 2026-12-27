import { createElement } from "react";
import {
  Activity, BatteryMedium, Compass, Gauge, Hash, ListChecks, MapPin, Mountain, PlugZap, Wifi, type LucideIcon,
} from "lucide-react";
import { tr } from "@/i18n/tr";
import { TypeParametre } from "@/types/objects";

/** Ce qu'un téléphone sait mesurer, du plus au moins utile, avec l'intérêt de chaque mesure. */
export const MESURES_TELEPHONE: { id: string; icone: LucideIcon; readonly interet: string }[] = [
  { id: "gps_position", icone: MapPin, get interet() { return tr("Savoir où il est et s'il quitte une zone"); } },
  { id: "gps_vitesse", icone: Gauge, get interet() { return tr("Être prévenu s'il va trop vite"); } },
  { id: "batterie", icone: BatteryMedium, get interet() { return tr("Être prévenu quand elle est faible"); } },
  { id: "accelerometre", icone: Activity, get interet() { return tr("Repérer un choc ou un mouvement"); } },
  { id: "batterie_etat", icone: PlugZap, get interet() { return tr("Savoir s'il est branché"); } },
  { id: "reseau_type", icone: Wifi, get interet() { return tr("Savoir comment il est connecté"); } },
  { id: "gps_altitude", icone: Mountain, get interet() { return tr("Suivre sa hauteur"); } },
  { id: "gps_cap", icone: Compass, get interet() { return tr("Savoir vers où il se dirige"); } },
];

const ICONES_TYPE: Record<TypeParametre, LucideIcon> = {
  [TypeParametre.NUMERIQUE]: Hash,
  [TypeParametre.CHAINE]: ListChecks,
  [TypeParametre.GEOSPATIAL]: MapPin,
};

/** Pastille carrée avec l'icône de la mesure. */
export function IconeMesure({ type, capteur }: { type: TypeParametre; capteur: string | null }) {
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-[#061939]">
      {createElement(MESURES_TELEPHONE.find((m) => m.id === capteur)?.icone ?? ICONES_TYPE[type] ?? Hash, {
        className: "size-5", "aria-hidden": true,
      })}
    </span>
  );
}

/** Mention d'une mesure que le téléphone n'a pas : l'application en tire une valeur au hasard. */
export function MentionSimulee() {
  return (
    <span title={tr("Le téléphone n'a pas ce capteur : l'application envoie des valeurs de démonstration.")}
      className="shrink-0 rounded-full border px-2 py-0.5 text-xs leading-none font-medium text-muted-foreground">
      {tr("Simulé")}
    </span>
  );
}
