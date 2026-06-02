"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { TimeSeriesChartProps } from "./TimeSeriesChart";

const TimeSeriesChart = dynamic(
  () => import("./TimeSeriesChart").then((m) => m.TimeSeriesChart),
  {
    ssr: false,
    loading: () => (
      <div
        className="gf-chart-mobile flex items-center justify-center border border-dashed rounded-lg"
        style={{ height: 260 }}
      >
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    ),
  }
);

export function LazyTimeSeriesChart(props: TimeSeriesChartProps) {
  return <TimeSeriesChart {...props} />;
}

export default LazyTimeSeriesChart;
