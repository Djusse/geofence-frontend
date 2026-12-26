"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ParameterReadout } from "@/components/marketing/ParameterReadout";
import { SectionHeader } from "@/components/marketing/SectionHeader";
import { useMarketingContent } from "@/hooks/useMarketingContent";

export function ParameterTypesTabs() {
  const { parameterTypes } = useMarketingContent();
  const { tabs } = parameterTypes;
  const [activeTab, setActiveTab] = useState(tabs[0].id);
  const current = tabs.find((t) => t.id === activeTab) ?? tabs[0];

  return (
    <section className="gf-marketing-section-alt py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeader title={parameterTypes.title} description={parameterTypes.description} />

        <div className="flex gap-6 border-b border-[#061939]/15 sm:gap-10" role="group" aria-label={parameterTypes.title}>
          {tabs.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={t.id === current.id}
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "-mb-px cursor-pointer border-b-2 pb-4 pt-2 text-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#f35704]",
                t.id === current.id
                  ? "border-[#f35704] text-[#061939]"
                  : "border-transparent text-muted-foreground hover:text-[#061939]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h3 className="gf-display text-2xl font-semibold">{current.titre}</h3>
            <p className="mt-3 max-w-lg leading-relaxed text-muted-foreground">{current.description}</p>
            <ul className="mt-7 space-y-3">
              {current.capacites.map((cap) => (
                <li key={cap} className="flex items-start gap-3">
                  <Check className="mt-1 size-4 shrink-0 text-[#f35704]" strokeWidth={3} aria-hidden />
                  {cap}
                </li>
              ))}
            </ul>
            <p className="mt-7 text-sm leading-relaxed text-muted-foreground">
              {current.exemples.map((ex) => ex.label).join(" · ")}
            </p>
          </div>
          <div className="rounded-3xl bg-[#061939] p-5 text-white sm:p-8">
            <ParameterReadout type={current.id} />
          </div>
        </div>
      </div>
    </section>
  );
}
