"use client";

import { intlLocale, tr } from "@/i18n/tr";

interface PlateformeChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value: number; color?: string; fill?: string }>;
  label?: string;
  unit?: string;
  valueLabel?: string;
}

export function PlateformeChartTooltip({
  active,
  payload,
  label,
  unit,
  valueLabel,
}: PlateformeChartTooltipProps) {
  if (!active || !payload?.length) return null;

  const entry = payload[0];
  const color = entry.color ?? entry.fill ?? "#061939";
  const name = valueLabel ?? entry.name ?? tr("Valeur");

  return (
    <div className="rounded-xl border border-[#eaeaec] bg-white px-3.5 py-2.5 shadow-lg shadow-[#061939]/10 text-sm">
      {label ? (
        <p className="font-medium text-xs text-muted-foreground capitalize">{label}</p>
      ) : null}
      <div className="mt-1 flex items-center gap-2">
        <span
          className="inline-block size-2.5 shrink-0 rounded-sm"
          style={{ background: color }}
        />
        <span className="text-xs text-muted-foreground">{name}</span>
        <span className="ml-auto font-bold tabular-nums text-[#061939]">
          {entry.value.toLocaleString(intlLocale())}
          {unit ? (
            <span className="ml-0.5 font-normal text-muted-foreground">{unit}</span>
          ) : null}
        </span>
      </div>
    </div>
  );
}

export default PlateformeChartTooltip;
