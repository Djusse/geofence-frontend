"use client";

/**
 * DeviceModePicker — sélection du mode de collecte des données.
 *
 * L'utilisateur choisit entre deux modes mutuellement exclusifs :
 *  - Application mobile  : appairage par QR code, capteurs du téléphone,
 *                          intervalle d'envoi configurable pour le dispositif.
 *  - Dispositif physique : association par clé d'activation imprimée sur
 *                          le boîtier, aucun QR code.
 */

import { tr } from "@/i18n/tr";
import { Cpu, Smartphone, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type DeviceMode = "mobile" | "hardware";

/** Intervalle minimum accepté par le backend (Device.MIN_TRANSMISSION_INTERVAL_SECONDS). */
const INTERVAL_MIN = 5;
/** Intervalle maximum accepté par le backend (Device.MAX_TRANSMISSION_INTERVAL_SECONDS). */
const INTERVAL_MAX = 86400;
/** Valeur par défaut affichée (Device.DEFAULT_TRANSMISSION_INTERVAL_SECONDS). */
const INTERVAL_DEFAULT = 30;

/** Formate un nombre de secondes en texte lisible. */
function formatInterval(s: number): string {
  if (s < 60) return `${s} s`;
  if (s % 3600 === 0) return `${s / 3600} h`;
  if (s % 60 === 0) return `${s / 60} min`;
  return `${Math.floor(s / 60)} min ${s % 60} s`;
}

interface DeviceModePickerProps {
  value: DeviceMode | null;
  onChange: (mode: DeviceMode) => void;
  /** Intervalle d'envoi en secondes (mode mobile uniquement). */
  transmissionInterval: number;
  onIntervalChange: (seconds: number) => void;
  disabled?: boolean;
}

const MODES: {
  id: DeviceMode;
  icon: React.ElementType;
  title: string;
  description: string;
  details: string[];
  badge: string;
}[] = [
  {
    id: "mobile",
    icon: Smartphone,
    get title() { return tr("Application mobile"); },
    get description() { return tr("Utilisez votre smartphone comme capteur via l'application Yowfencer."); },
    get details() { return [tr("Appairage par QR code"), tr("Capteurs natifs du téléphone (GPS, accéléromètre…)"), tr("Grandeurs simulées possibles")]; },
    get badge() { return tr("Recommandé pour démarrer"); },
  },
  {
    id: "hardware",
    icon: Cpu,
    get title() { return tr("Dispositif physique"); },
    get description() { return tr("Associez un boîtier ou une sonde dédiée via sa clé d'activation."); },
    get details() { return [tr("Aucun QR code requis"), tr("Clé d'activation imprimée sur l'étiquette du boîtier"), tr("Idéal pour un déploiement permanent")]; },
    get badge() { return tr("Boîtier / sonde IoT"); },
  },
];

export function DeviceModePicker({
  value,
  onChange,
  transmissionInterval,
  onIntervalChange,
  disabled = false,
}: DeviceModePickerProps) {
  function handleIntervalInput(raw: string) {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    const clamped = Math.min(INTERVAL_MAX, Math.max(INTERVAL_MIN, parsed));
    onIntervalChange(clamped);
  }

  return (
    <div className="space-y-4">
      {/* Cartes de choix */}
      <div className="grid gap-4 sm:grid-cols-2">
        {MODES.map(({ id, icon: Icon, title, description, details, badge }) => {
          const selected = value === id;
          return (
            <button
              key={id}
              type="button"
              disabled={disabled}
              onClick={() => onChange(id)}
              className={cn(
                "group relative flex flex-col gap-3 rounded-xl border-2 p-5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/40 hover:bg-muted/30",
                disabled && "cursor-not-allowed opacity-60"
              )}
              aria-pressed={selected}
            >
              {/* Badge */}
              <span
                className={cn(
                  "absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10px] font-medium",
                  selected
                    ? "bg-primary/15 text-primary"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {badge}
              </span>

              {/* Icône */}
              <div
                className={cn(
                  "flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                <Icon className="size-5" aria-hidden />
              </div>

              {/* Texte */}
              <div className="space-y-1">
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>

              {/* Détails */}
              <ul className="space-y-1">
                {details.map((detail) => (
                  <li key={detail} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        "size-1.5 rounded-full shrink-0",
                        selected ? "bg-primary" : "bg-muted-foreground/40"
                      )}
                      aria-hidden
                    />
                    {detail}
                  </li>
                ))}
              </ul>

              {/* Indicateur de sélection */}
              {selected && (
                <span className="absolute bottom-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M2 6l3 3 5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Configurateur d'intervalle — visible uniquement en mode mobile */}
      {value === "mobile" && (
        <div className="rounded-xl border bg-muted/20 p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-muted-foreground shrink-0" aria-hidden />
            <div>
              <p className="text-sm font-medium">{tr("Intervalle d'envoi des mesures")}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {tr("Fréquence à laquelle l'application mobile envoie les données au serveur. Cette valeur s'applique à l'ensemble du dispositif.")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 space-y-1">
              <Label htmlFor="transmission-interval" className="text-xs text-muted-foreground">
                {tr("Intervalle ({0}–{1} secondes)", INTERVAL_MIN, INTERVAL_MAX)}
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="transmission-interval"
                  type="number"
                  min={INTERVAL_MIN}
                  max={INTERVAL_MAX}
                  value={transmissionInterval}
                  onChange={(e) => handleIntervalInput(e.target.value)}
                  disabled={disabled}
                  className="h-8 w-28 text-sm font-mono"
                />
                <span className="text-xs text-muted-foreground">{tr("secondes")}</span>
                <span className="ml-auto rounded-md border bg-background px-2.5 py-1 font-mono text-xs font-medium tabular-nums">
                  {formatInterval(transmissionInterval)}
                </span>
              </div>
            </div>
          </div>

          {/* Boutons de préréglage rapide */}
          <div className="flex flex-wrap gap-2">
            {[10, 30, 60, 300, 600].map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={disabled}
                onClick={() => onIntervalChange(preset)}
                className={cn(
                  "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                  transmissionInterval === preset
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/40 text-muted-foreground hover:text-foreground"
                )}
              >
                {formatInterval(preset)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export { INTERVAL_DEFAULT };
export default DeviceModePicker;
