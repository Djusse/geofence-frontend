"use client";

import { useState } from "react";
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
  Compass,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MARKETING_BADGE } from "@/lib/marketing-theme";
import { useMarketingContent } from "@/hooks/useMarketingContent";

const EXAMPLE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "engine-temp": Thermometer,
  "fuel-level": Droplets,
  pressure: Gauge,
  "vehicle-pos": Navigation,
  "warehouse-fence": Layers,
  "delivery-route": Map,
  "machine-state": Power,
  "operating-mode": Activity,
  "fault-code": AlertTriangle,
};

const TAB_THEMES: Record<
  string,
  {
    dotClass: string;
    gradient: string;
    bgLight: string;
    bgDark: string;
  }
> = {
  numerique: {
    dotClass: "bg-[#061939] shadow-[#061939]/30",
    gradient: "from-[#061939]/5 via-transparent to-transparent",
    bgLight: "bg-[#f5f5f6] border-[#f0f0f2] text-[#061939]",
    bgDark: "",
  },
  geospatial: {
    dotClass: "bg-[#f35704] shadow-[#f35704]/30",
    gradient: "from-[#f35704]/8 via-transparent to-transparent",
    bgLight: "bg-[#fde8dc]/60 border-[#f35704]/15 text-[#061939]",
    bgDark: "",
  },
  string: {
    dotClass: "bg-[#061939]/60 shadow-[#061939]/20",
    gradient: "from-[#f5f5f6]/80 via-transparent to-transparent",
    bgLight: "bg-white border-[#f0f0f2] text-[#061939]",
    bgDark: "",
  },
};

interface ParameterTypesTabsProps {
  embedded?: boolean;
}

export function ParameterTypesTabs({ embedded = false }: ParameterTypesTabsProps) {
  const m = useMarketingContent();
  const tabs = m.parameterTypes.tabs;
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "numerique");

  const currentTab = tabs.find((t) => t.id === activeTab) ?? tabs[0];
  const activeTheme = TAB_THEMES[currentTab.id] ?? TAB_THEMES.numerique;

  if (!currentTab) return null;

  return (
    <section
      className={cn(
        "relative overflow-hidden gf-marketing-section-white border-t border-[#f0f0f2]",
        embedded ? "py-12" : "py-20 sm:py-28"
      )}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#f35704]/[0.04] rounded-full blur-[120px] pointer-events-none" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge className={cn("mb-4 hover:bg-[#f35704]/15", MARKETING_BADGE)}>
            {m.parameterTypes.badge}
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-[#061939] leading-none">
            {m.parameterTypes.title}
          </h2>
          <p className="mt-4 text-[#061939]/65">{m.parameterTypes.description}</p>
        </div>

        <div className="max-w-lg mx-auto mb-10">
          <div className="bg-white border border-[#eaeaec]/60 backdrop-blur-md rounded-2xl p-1.5 flex gap-1.5 shadow-sm">
            {tabs.map((t) => {
              const isActive = t.id === activeTab;
              const theme = TAB_THEMES[t.id] ?? TAB_THEMES.numerique;
              return (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={cn(
                    "flex-1 relative py-2.5 px-4 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none",
                    isActive
                      ? "bg-white text-[#061939] border border-[#d4d4d8] shadow-[0_4px_20px_rgba(6,25,57,0.06)]"
                      : "text-[#061939]/55 hover:text-[#f35704] hover:bg-white/60 border border-transparent"
                  )}
                >
                  <span
                    className={cn(
                      "size-2 rounded-full transition-transform duration-300",
                      theme.dotClass,
                      isActive && "scale-125"
                    )}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl border border-[#d4d4d8] bg-white/90 backdrop-blur-xl p-8 sm:p-10 shadow-xl shadow-[#061939]/5 transition-all duration-500">
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-br opacity-60 pointer-events-none transition-all duration-500",
                activeTheme.gradient
              )}
            />

            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-[#f0f0f2] pb-6 mb-8">
                <div className="space-y-1 text-left">
                  <span className="text-xs font-bold text-[#f35704] uppercase tracking-widest">
                    {m.parameterTypes.dataTypeLabel}
                  </span>
                  <h3 className="text-2xl font-bold text-[#061939] tracking-tight">
                    {currentTab.titre}
                  </h3>
                </div>
                <p className="max-w-md text-[#061939]/65 text-sm leading-relaxed text-left">
                  {currentTab.description}
                </p>
              </div>

              <div className="grid gap-8 md:grid-cols-2">
                <div className="text-left space-y-4">
                  <h4 className="text-xs font-bold text-[#061939] uppercase tracking-widest">
                    {m.parameterTypes.examplesLabel}
                  </h4>
                  <div className="flex flex-col gap-2.5">
                    {currentTab.exemples.map((ex) => {
                      const Icon = EXAMPLE_ICONS[ex.id] ?? Compass;
                      return (
                        <div
                          key={ex.id}
                          className={cn(
                            "flex items-center gap-3.5 px-4 py-3 rounded-2xl border transition-all duration-300 hover:translate-x-1 group/ex",
                            activeTheme.bgLight,
                            activeTheme.bgDark
                          )}
                        >
                          <div className="flex size-9 items-center justify-center rounded-xl bg-white shadow-sm text-[#061939] transition-transform duration-300 group-hover/ex:scale-105">
                            <Icon className="size-4.5" />
                          </div>
                          <span className="text-[13.5px] font-semibold">{ex.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="text-left space-y-4">
                  <h4 className="text-xs font-bold text-[#061939] uppercase tracking-widest">
                    {m.parameterTypes.capabilitiesLabel}
                  </h4>
                  <ul className="space-y-3.5">
                    {currentTab.capacites.map((cap) => (
                      <li key={cap} className="flex items-center gap-3.5 group/cap">
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#f35704]/10 text-[#f35704] transition-all duration-300 group-hover/cap:scale-110">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                        <span className="text-[13.5px] font-semibold text-[#061939]/75">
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
