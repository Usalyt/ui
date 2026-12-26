import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NothingWidgetDashboard } from "./nothing-widget-dashboard";

const meta: Meta<typeof NothingWidgetDashboard> = {
  title: "Blocks/NothingWidgetDashboard",
  component: NothingWidgetDashboard,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-6 sm:p-10">
      <NothingWidgetDashboard />
    </div>
  ),
};

export const DarkNothingMode: Story = {
  render: () => (
    <div className="dark mx-auto w-full max-w-6xl rounded-2xl bg-background p-6 text-foreground sm:p-10">
      <NothingWidgetDashboard clockValue="22:15" cpuLoad={48} memoryLoad={62} initialGain={76} />
    </div>
  ),
};
