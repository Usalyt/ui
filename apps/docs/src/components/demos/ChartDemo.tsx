import * as React from "react";
import { BarChart, ChartContainer, ChartLegend, RadialGauge, Sparkline } from "@usalyt/ui";

const LATENCY_SERIES = [38, 42, 36, 48, 44, 52, 41, 39, 46, 43, 37, 40];

const THROUGHPUT_DATA = [
  { label: "Mon", value: 64 },
  { label: "Tue", value: 78 },
  { label: "Wed", value: 92, highlight: true },
  { label: "Thu", value: 71 },
  { label: "Fri", value: 85 },
];

export function ChartDemo() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-4 md:grid-cols-2">
      <ChartContainer
        title="Edge Latency"
        description="p95 response time (ms)"
        className="flex flex-col gap-4"
      >
        <Sparkline
          data={LATENCY_SERIES}
          height={64}
          showArea
          showEndDot
          tone="primary"
          label="Edge latency over the last 12 intervals"
        />
        <ChartLegend
          items={[
            { label: "p95 Latency", color: "var(--color-primary)" },
            { label: "SLA Target", color: "var(--color-pulse-green)" },
          ]}
        />
      </ChartContainer>

      <ChartContainer
        title="Cluster Utilization"
        description="Active telemetry capacity"
        className="flex items-center justify-around gap-4"
      >
        <RadialGauge value={74} max={100} size={112} sublabel="CPU" tone="primary" />
        <RadialGauge value={91} max={100} size={112} sublabel="HEALTH" tone="success" />
      </ChartContainer>

      <ChartContainer
        title="Daily Requests"
        description="Thousands of requests per region"
        className="md:col-span-2"
      >
        <BarChart
          data={THROUGHPUT_DATA}
          height={140}
          showLabels
          showValues
          label="Daily request volume"
        />
      </ChartContainer>
    </div>
  );
}
