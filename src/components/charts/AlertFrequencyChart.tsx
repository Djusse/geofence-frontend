"use client";

/**
 * AlertFrequencyChart — Task 11.3
 *
 * Bar chart showing alert frequency over the last 7 days.
 * Uses Recharts BarChart, split by severity (critique / avertissement / info).
 *
 * Requirements: 6.8, 6.9
 */

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { useAppContent } from "@/hooks/useAppContent";

export interface AlertFrequencyPoint {
  date: string;        // e.g. "25 mai"
  critique: number;
  avertissement: number;
  info: number;
}

export type AlertFrequencyPalette = "severity" | "muted";

const BAR_COLORS: Record<
  AlertFrequencyPalette,
  { critique: string; avertissement: string; info: string }
> = {
  severity: { critique: "#ef4444", avertissement: "#f59e0b", info: "#6366f1" },
  muted: { critique: "#061939", avertissement: "#7e95b8", info: "#cbd5e1" },
};

export interface AlertFrequencyChartProps {
  data: AlertFrequencyPoint[];
  hauteur?: number;
  palette?: AlertFrequencyPalette;
}

function CustomTooltip({
  active,
  payload,
  label,
  totalLabel,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  totalLabel: string;
}) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + p.value, 0);
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 shadow-md text-sm space-y-1">
      <p className="font-medium text-xs text-muted-foreground">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span
            className="inline-block size-2 rounded-full flex-shrink-0"
            style={{ background: p.color }}
          />
          <span className="text-xs">{p.name}</span>
          <span className="font-semibold ml-auto">{p.value}</span>
        </div>
      ))}
      <div className="border-t pt-1 flex justify-between text-xs text-muted-foreground">
        <span>{totalLabel}</span>
        <span className="font-semibold">{total}</span>
      </div>
    </div>
  );
}

export function AlertFrequencyChart({
  data,
  hauteur = 200,
  palette = "muted",
}: AlertFrequencyChartProps) {
  const charts = useAppContent().dashboard.charts;
  const colors = BAR_COLORS[palette];
  if (!data.length) {
    return (
      <div
        className="flex items-center justify-center text-sm text-muted-foreground rounded-lg border border-dashed border-[#eaeaec] bg-[#f7f7f9]"
        style={{ height: hauteur }}
      >
        {charts.empty}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={hauteur}>
      <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip totalLabel={charts.total} />} />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Bar
          dataKey="critique"
          name={charts.series.critical}
          fill={colors.critique}
          radius={[3, 3, 0, 0]}
          stackId="a"
        />
        <Bar
          dataKey="avertissement"
          name={charts.series.warning}
          fill={colors.avertissement}
          radius={[0, 0, 0, 0]}
          stackId="a"
        />
        <Bar
          dataKey="info"
          name={charts.series.info}
          fill={colors.info}
          radius={[0, 0, 3, 3]}
          stackId="a"
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default AlertFrequencyChart;
