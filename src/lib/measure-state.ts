/** Dernière valeur d'une mesure : comment l'afficher, et respecte-t-elle ses limites ? */
import { intlLocale, tr } from "@/i18n/tr";
import { dansLaZone, positionDe, zonesDe } from "@/lib/geo-measures";
import { libelleEtat } from "@/lib/measure-form";
import { TypeParametre, TypeRegleAlerte, type Parametre } from "@/types/objects";

export interface EtatMesure {
  texte: string;
  unite?: string;
  /** Absent quand la mesure n'a pas de limite, ou une limite qui dépend du temps. */
  verdict?: { alerte: boolean; libelle: string };
}

export function etatMesure(p: Parametre, valeur: unknown): EtatMesure {
  if (p.type === TypeParametre.NUMERIQUE) {
    const n = Number(valeur);
    if (valeur === null || Number.isNaN(n)) return { texte: "—" };
    const seuils = (p.regles ?? []).flatMap((r) => (r.type === TypeRegleAlerte.SEUIL_SIMPLE ? [r] : []));
    const depasse = seuils.find((r) => (r.direction === "min" ? n < r.valeur : n > r.valeur));
    return {
      texte: n.toLocaleString(intlLocale(), { maximumFractionDigits: 1 }),
      unite: p.unite,
      verdict: seuils.length === 0 ? undefined
        : !depasse ? { alerte: false, libelle: tr("Dans les limites") }
          : { alerte: true, libelle: depasse.direction === "min" ? tr("Trop bas") : tr("Trop haut") },
    };
  }
  if (p.type === TypeParametre.CHAINE) {
    const v = String(valeur ?? "");
    const surveillees = p.configuration?.valeursDeclenchantes ?? [];
    return {
      texte: libelleEtat(v) || "—",
      verdict: surveillees.length === 0 ? undefined
        : surveillees.includes(v) ? { alerte: true, libelle: tr("À vérifier") } : { alerte: false, libelle: tr("Normal") },
    };
  }
  const position = positionDe(valeur);
  if (!position) return { texte: "—" };
  const { zones } = zonesDe(p);
  const dedans = zones.filter((z) => dansLaZone(position, z));
  const texte = zones.length === 0 ? tr("Localisé") : dedans.length ? tr("Dans la zone") : tr("Hors de la zone");
  if (zones.length === 0) return { texte };
  const alerte = dedans.some((z) => z.interdite) || zones.some((z) => !z.interdite && !dedans.includes(z));
  return { texte, verdict: { alerte, libelle: alerte ? tr("Zone non respectée") : tr("Zone respectée") } };
}

/** Silence au-delà duquel un appareil est considéré comme déconnecté : trois envois manqués, 2 min au moins. */
export function estEnDirect(derniere: string | null | undefined, intervalleSecondes: number | undefined, maintenant: number): boolean {
  return !!derniere && maintenant - new Date(derniere).getTime() < Math.max(120, 3 * (intervalleSecondes || 60)) * 1000;
}

export function ilYA(iso: string, maintenant: number): string {
  const minutes = Math.floor((maintenant - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return tr("À l'instant");
  if (minutes < 60) return tr("Il y a {0} min", minutes);
  if (minutes < 1440) return tr("Il y a {0} h", Math.floor(minutes / 60));
  return tr("Il y a {0} j", Math.floor(minutes / 1440));
}
