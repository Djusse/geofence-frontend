"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { AlertFrequencyChartProps } from "./AlertFrequencyChart";

const AlertFrequencyChart = dynamic(
  () => import("./AlertFrequencyChart").then((m) => m.AlertFrequencyChart),
  {
    ssr: false,
    loading: () => (
      <div
        className="gf-chart-mobile flex items-center justify-center border border-dashed rounded-lg"
        style={{ height: 200 }}
      >
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

export function LazyAlertFrequencyChart(props: AlertFrequencyChartProps) {
  return <AlertFrequencyChart {...props} />;
}

export default LazyAlertFrequencyChart;
