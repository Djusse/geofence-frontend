"use client";

/**
 * TimeSeriesChart — Task 10.2
 *
 * Interactive Recharts line chart for numerical parameter measurements.
 * Features:
 *  - Threshold reference lines with severity coloring
 *  - Tooltip with formatted value + unit
 *  - Responsive layout
 *  - Time-axis with formatted labels
 *
 * Requirements: 5.1, 5.4, 5.8, 14.3
 */

import { intlLocale, tr } from "@/i18n/tr";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface MesurePoint {
  /** ISO timestamp */
  timestamp: string;
  valeur: number;
}

export interface SeuilReference {
  valeur: number;
  direction: "min" | "max";
  severite: "avertissement" | "critique";
  label?: string;
}

export interface TimeSeriesChartProps {
  mesures: MesurePoint[];
  seuils?: SeuilReference[];
  unite?: string;
  couleur?: string;
  hauteur?: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimestamp(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleTimeString(intlLocale(), { hour: "2-digit", minute: "2-digit" });
}

function formatDate(ts: string): string {
  const d = new Date(ts);
  return d.toLocaleString(intlLocale(), {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const SEVERITY_COLORS: Record<string, string> = {
  critique: "#ef4444",
  avertissement: "#f59e0b",
};

// ---------------------------------------------------------------------------
// Custom Tooltip
// ---------------------------------------------------------------------------

function CustomTooltip({
  active,
  payload,
  label,
  unite,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  unite?: string;
}) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 shadow-md text-sm">
      <p className="text-muted-foreground text-xs mb-1">{label ? formatDate(label) : ""}</p>
      <p className="font-semibold">
        {val.toLocaleString(intlLocale(), { maximumFractionDigits: 2 })}
        {unite ? <span className="ml-1 text-muted-foreground font-normal">{unite}</span> : null}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TimeSeriesChart({
  mesures,
  seuils = [],
  unite,
  couleur = "#6366f1",
  hauteur = 260,
}: TimeSeriesChartProps) {
  if (mesures.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-sm text-muted-foreground rounded-lg border border-dashed"
        style={{ height: hauteur }}
      >
        {tr("Aucune mesure disponible")}
      </div>
    );
  }

  const data = mesures.map((m) => ({
    timestamp: m.timestamp,
    valeur: m.valeur,
  }));

  return (
    <div className="gf-chart-mobile w-full" style={{ height: hauteur }}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis
          dataKey="timestamp"
          tickFormatter={formatTimestamp}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          className="text-muted-foreground"
        />
        <YAxis
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          className="text-muted-foreground"
          tickFormatter={(v: number) =>
            v.toLocaleString(intlLocale(), { maximumFractionDigits: 1 })
          }
          unit={unite ? ` ${unite}` : undefined}
        />
        <Tooltip content={<CustomTooltip unite={unite} />} />
        <Legend
          formatter={(value: string) =>
            value === "valeur" ? (unite ? `${tr("Valeur")} (${unite})` : "Valeur") : value
          }
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12 }}
        />

        {/* Threshold reference lines */}
        {seuils.map((s, i) => (
          <ReferenceLine
            key={i}
            y={s.valeur}
            stroke={SEVERITY_COLORS[s.severite] ?? "#94a3b8"}
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{
              value: s.label ?? `${s.direction === "max" ? "Max" : "Min"} (${s.valeur}${unite ? ` ${unite}` : ""})`,
              position: s.direction === "max" ? "insideTopRight" : "insideBottomRight",
              fontSize: 10,
              fill: SEVERITY_COLORS[s.severite] ?? "#94a3b8",
            }}
          />
        ))}

        <Line
          type="monotone"
          dataKey="valeur"
          stroke={couleur}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, strokeWidth: 0 }}
          animationDuration={600}
        />
      </LineChart>
    </ResponsiveContainer>
    </div>
  );
}

export default TimeSeriesChart;
