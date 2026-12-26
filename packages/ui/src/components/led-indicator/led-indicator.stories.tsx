import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LedIndicator } from "./led-indicator";

const meta: Meta<typeof LedIndicator> = {
  title: "Primitives/LedIndicator",
  component: LedIndicator,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const StatesAndTones: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-border bg-card p-6">
      <LedIndicator tone="success" state="steady" label="ONLINE" />
      <LedIndicator tone="signal" state="pulse" label="RECORDING" />
      <LedIndicator tone="warning" state="blink" label="SYNCING" />
      <LedIndicator tone="danger" state="steady" size="md" label="FAULT" />
      <LedIndicator tone="primary" state="off" label="STANDBY" />
      <LedIndicator tone="muted" state="steady" size="xs" label="IDLE" />
    </div>
  ),
};
