"use client";

import { tr } from "@/i18n/tr";
import { Bell, Check, KeyRound, Mail } from "lucide-react";
import { ParameterReadout } from "@/components/marketing/ParameterReadout";
import { useMarketingContent } from "@/hooks/useMarketingContent";
import { cn } from "@/lib/utils";

/** Dernières mesures, la plus récente (orange) venant de dépasser le seuil. */
const BARS = [38, 42, 40, 45, 43, 39, 44, 48, 46, 50, 47, 44, 49, 53, 51, 48, 54, 58, 55, 60, 64, 70, 78, 92];

function LiveBars({ value }: { value: string }) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
      <p className="gf-display shrink-0 text-5xl font-semibold leading-none">{value}</p>
      <div className="relative flex h-40 flex-1 items-end gap-1 sm:gap-1.5">
        <span className="absolute inset-x-0 bottom-[80%] border-t-2 border-dashed border-[#FF6B00]" />
        {BARS.map((height, i) => (
          <span
            key={i}
            className={cn("flex-1 rounded-t", i === BARS.length - 1 ? "bg-[#FF6B00]" : "bg-white/25")}
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
}

/** Illustration décorative d'une fonctionnalité (données fictives). */
export function FeatureVisual({ id }: { id: string }) {
  const { visuals } = useMarketingContent().features;

  switch (id) {
    case "monitoring":
      return <LiveBars value={visuals.live} />;
    case "geolocation":
      return <ParameterReadout type="geospatial" />;
    case "alerts":
      return (
        <div className="space-y-2.5">
          <p className="flex items-center gap-3 rounded-2xl bg-[#0F172A] px-4 py-3.5 font-semibold text-white">
            <Bell className="size-5 shrink-0 text-[#ff8a4c]" /> {visuals.rule}
          </p>
          <p className="ml-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 font-semibold">
            <Mail className="size-5 shrink-0 text-[#0F172A]/60" /> {visuals.sent}
          </p>
        </div>
      );
    case "multi-objects":
      return (
        <ul className="divide-y divide-[#0F172A]/10 rounded-2xl bg-white px-5">
          {visuals.objects.map((o) => (
            <li key={o.name} className="flex items-center gap-3 py-3.5">
              <span className={cn("size-2.5 shrink-0 rounded-full", o.alert ? "bg-[#FF6B00]" : "bg-[#0F172A]/30")} />
              <span className="font-semibold">{o.name}</span>
              <span className={cn("ml-auto text-sm", o.alert ? "font-semibold text-[#c24403]" : "text-muted-foreground")}>
                {o.value}
              </span>
            </li>
          ))}
        </ul>
      );
    case "api":
      return (
        <pre className="overflow-x-auto font-mono text-[13px] leading-7 text-white/85">
          <span className="font-semibold text-[#ff8a4c]">POST</span> /v1/mesures/&#123;objetId&#125;{"\n"}
          {tr("X-Api-Key: dev_…")}{"\n"}
          &#123; <span className="text-[#ff8a4c]">&quot;valeur&quot;</span>: 24.5 &#125;
        </pre>
      );
    default:
      return (
        <ul className="space-y-2.5">
          {visuals.roles.map((role) => (
            <li key={role} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-semibold">
              <KeyRound className="size-[18px] shrink-0 text-[#0F172A]/60" />
              {role}
              <Check className="ml-auto size-4 text-[#FF6B00]" strokeWidth={3} />
            </li>
          ))}
        </ul>
      );
  }
}
