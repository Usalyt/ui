import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedMeter } from "./segmented-meter";

const meta: Meta<typeof SegmentedMeter> = {
  title: "Primitives/SegmentedMeter",
  component: SegmentedMeter,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const AllVariants: Story = {
  render: () => (
    <div className="flex w-full max-w-md flex-col gap-6 rounded-xl border border-border bg-card p-6">
      <SegmentedMeter value={74} segments={24} variant="ticks" tone="primary" label="CPU LOAD" />
      <SegmentedMeter value={82} segments={16} variant="dots" tone="success" label="SIGNAL LOCK" />
      <SegmentedMeter value={60} segments={12} variant="blocks" tone="warning" label="THERMAL" />
      <SegmentedMeter value={88} segments={16} variant="hatched" tone="danger" label="MEMORY" />
    </div>
  ),
};
