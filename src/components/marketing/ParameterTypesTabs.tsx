"use client";

import { useState } from "react";
import { TYPES_PARAMETRES } from "@/lib/marketing-content";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Thermometer,
  Droplets,
  Gauge,
  Navigation,
  Layers,
  Map,
  Power,
  Activity,
  AlertTriangle,
  Compass
} from "lucide-react";
import { cn } from "@/lib/utils";

// Map dynamic icons for examples to show off attention to detail
const EXAMPLE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  // Numérique
  "Température moteur (°C)": Thermometer,
  "Niveau de carburant (%)": Droplets,
  "Pression (bar)": Gauge,
  // Géospatial
  "Position véhicule": Navigation,
  "Géofencing entrepôt": Layers,
  "Itinéraire de livraison": Map,
  // Chaîne
  "État machine (marche/arrêt)": Power,
  "Mode opératoire": Activity,
  "Code défaut": AlertTriangle,
};

// Map dynamic color tokens for each category tab
const TAB_THEMES: Record<string, {
  dotClass: string;
  gradient: string;
  bgLight: string;
  bgDark: string;
}> = {
  numerique: {
    dotClass: "bg-blue-500 shadow-blue-500/50",
    gradient: "from-blue-500/5 via-transparent to-transparent",
    bgLight: "bg-blue-50/40 border-blue-100/50 text-blue-700",
    bgDark: "dark:bg-blue-500/10 dark:border-blue-500/10 dark:text-blue-400"
  },
  geospatial: {
    dotClass: "bg-emerald-500 shadow-emerald-500/50",
    gradient: "from-emerald-500/5 via-transparent to-transparent",
    bgLight: "bg-emerald-50/40 border-emerald-100/50 text-emerald-700",
    bgDark: "dark:bg-emerald-500/10 dark:border-emerald-500/10 dark:text-emerald-400"
  },
  string: {
    dotClass: "bg-amber-500 shadow-amber-500/50",
    gradient: "from-amber-500/5 via-transparent to-transparent",
    bgLight: "bg-amber-50/40 border-amber-100/50 text-amber-700",
    bgDark: "dark:bg-amber-500/10 dark:border-amber-500/10 dark:text-amber-400"
  }
};

interface ParameterTypesTabsProps {
  /** Intégré dans CapabilitiesSection — sans wrapper section ni titre */
  embedded?: boolean;
}

export function ParameterTypesTabs({ embedded = false }: ParameterTypesTabsProps) {
  const [activeTab, setActiveTab] = useState<string>("numerique");
  
  const currentTab = TYPES_PARAMETRES.find((t) => t.id === activeTab) || TYPES_PARAMETRES[0];
  const activeTheme = TAB_THEMES[currentTab.id] || TAB_THEMES.numerique;

  return (
    <section className="py-20 sm:py-28 relative overflow-hidden bg-white border-t border-slate-100 dark:border-white/[0.03]">
      {/* Decorative radial gradient in background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-teal-500/[0.03] dark:bg-teal-500/2 rounded-full blur-[120px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge className="mb-4 bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 dark:border-teal-500/10 hover:bg-teal-500/15">
            Flexibilité IoT
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-slate-900 dark:text-white leading-none">
            Trois types de paramètres
          </h2>
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            Numérique, géospatial ou chaîne — configurez les règles adaptées à chaque mesure.
          </p>
        </div>

        {/* Tab switcher bar */}
        <div className="max-w-lg mx-auto mb-10">
          <div className="bg-slate-100/80 dark:bg-white/[0.02] border border-slate-200/50 dark:border-white/[0.06] backdrop-blur-md rounded-2xl p-1.5 flex gap-1.5">
            {TYPES_PARAMETRES.map((t) => {
              const isActive = t.id === activeTab;
              const theme = TAB_THEMES[t.id] || TAB_THEMES.numerique;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "flex-1 relative py-2.5 px-4 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none",
                    isActive
                      ? "bg-white dark:bg-[#111625] text-slate-900 dark:text-white border border-slate-200/80 dark:border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.03)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.4)]"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/40 dark:hover:bg-white/[0.01] border border-transparent"
                  )}
                >
                  <span className={cn("size-2 rounded-full transition-transform duration-300", theme.dotClass, isActive && "scale-125")} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content display box */}
        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#080c14]/70 backdrop-blur-xl p-8 sm:p-10 shadow-xl shadow-slate-200/30 dark:shadow-black/60 transition-all duration-500">
            {/* Background dynamic spotlight glow */}
            <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 dark:opacity-30 pointer-events-none transition-all duration-500", activeTheme.gradient)} />

            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-slate-100 dark:border-white/[0.05] pb-6 mb-8">
                <div className="space-y-1 text-left">
                  <span className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest">
                    Type de Donnée
                  </span>
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                    {currentTab.titre}
                  </h3>
                </div>
                <p className="max-w-md text-slate-500 dark:text-slate-400 text-sm leading-relaxed text-left">
                  {currentTab.description}
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                {/* Examples */}
                <div className="text-left space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">
                    Exemples de mesures
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {currentTab.exemples.map((ex) => {
                      const Icon = EXAMPLE_ICONS[ex] || Compass;
                      return (
                        <div
                          key={ex}
                          className={cn(
                            "flex items-center gap-3.5 px-4 py-3 rounded-2xl border transition-all duration-300 hover:translate-x-1 group/ex",
                            activeTheme.bgLight,
                            activeTheme.bgDark
                          )}
                        >
                          <div className="flex size-9 items-center justify-center rounded-xl bg-white dark:bg-[#111625] shadow-sm text-slate-700 dark:text-slate-300 transition-transform duration-300 group-hover/ex:scale-105">
                            <Icon className="size-4.5" />
                          </div>
                          <span className="text-[13.5px] font-semibold">
                            {ex}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Capabilities */}
                <div className="text-left space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest">
                    Capacités intégrées
                  </h4>
                  <ul className="space-y-3.5">
                    {currentTab.capacites.map((cap) => (
                      <li key={cap} className="flex items-center gap-3.5 group/cap">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-400 transition-all duration-300 group-hover/cap:scale-110">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <span className="text-[13.5px] font-semibold text-slate-600 dark:text-slate-300">
                          {cap}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
