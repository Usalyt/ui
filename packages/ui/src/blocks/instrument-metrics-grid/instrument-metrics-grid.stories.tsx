import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { InstrumentMetricsGrid } from "./instrument-metrics-grid";

const meta: Meta<typeof InstrumentMetricsGrid> = {
  title: "Blocks/InstrumentMetricsGrid",
  component: InstrumentMetricsGrid,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
      <InstrumentMetricsGrid />
    </div>
  ),
};

export const DarkGraphite: Story = {
  render: () => (
    <div className="dark mx-auto w-full max-w-6xl rounded-2xl bg-[#0e0e10] p-8 text-[#f2f1ed] sm:p-12">
      <InstrumentMetricsGrid
        tickValue={84}
        tickLabel="Contrast pass rate"
        dotValue={92}
        dotLabel="Token coverage"
        dialAngle={215}
        dialTitle="Focus lock"
        dialSubtitle="WCAG AA"
        curveTitle="Audit velocity"
        curveMeta="18 runs / wk"
      />
    </div>
  ),
};
