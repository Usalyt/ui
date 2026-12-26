import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  BarChart,
  ChartContainer,
  ChartEmptyState,
  ChartLegend,
  RadialGauge,
  Sparkline,
} from "./chart";

const meta: Meta<typeof ChartContainer> = {
  title: "Primitives/Chart",
  component: ChartContainer,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <ChartContainer
        title="Throughput Sparkline"
        description="Real-time request velocity sampled every 5 seconds."
      >
        <div className="w-full space-y-3">
          <Sparkline
            data={[18, 26, 22, 39, 34, 52, 48, 66, 61, 78]}
            height={80}
            label="Request throughput"
          />
          <ChartLegend
            items={[
              { label: "Active Stream", color: "var(--color-primary)" },
              { label: "Baseline", color: "var(--color-border)" },
            ]}
          />
        </div>
      </ChartContainer>
    </div>
  ),
};

export const BarChartExample: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <ChartContainer
        title="Weekly Deployments"
        description="Production releases per weekday with peak highlight."
      >
        <BarChart
          data={[
            { label: "Mon", value: 14 },
            { label: "Tue", value: 22 },
            { label: "Wed", value: 36, highlight: true },
            { label: "Thu", value: 28 },
            { label: "Fri", value: 19 },
          ]}
          height={150}
          showLabels
          showValues
          label="Weekly deployments"
        />
      </ChartContainer>
    </div>
  ),
};

export const RadialGaugeExample: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <RadialGauge value={84} label="84%" sublabel="HEALTH" tone="success" />
      <RadialGauge value={62} label="62%" sublabel="LOAD" tone="primary" />
      <RadialGauge value={91} label="91%" sublabel="THERMAL" tone="danger" />
    </div>
  ),
};

export const EmptyState: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <ChartContainer
        title="Analytics Breakdown"
        description="No events recorded for this selected time window."
      >
        <ChartEmptyState message="No analytical data recorded in the last 24 hours." />
      </ChartContainer>
    </div>
  ),
};
