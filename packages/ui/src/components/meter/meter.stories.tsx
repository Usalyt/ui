import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "./meter";

const meta: Meta<typeof Meter> = {
  title: "Primitives/Meter",
  component: Meter,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Meter value={68} min={0} max={100}>
        <div className="flex items-center justify-between">
          <MeterLabel>Storage Used</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </div>
  ),
};

export const SemanticVariants: Story = {
  render: () => (
    <div className="w-full max-w-sm space-y-4">
      <Meter value={35}>
        <div className="flex items-center justify-between">
          <MeterLabel>Nominal Load</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack size="sm">
          <MeterIndicator variant="success" />
        </MeterTrack>
      </Meter>
      <Meter value={74}>
        <div className="flex items-center justify-between">
          <MeterLabel>Elevated Load</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack size="md">
          <MeterIndicator variant="warning" />
        </MeterTrack>
      </Meter>
      <Meter value={94}>
        <div className="flex items-center justify-between">
          <MeterLabel>Critical Threshold</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack size="lg">
          <MeterIndicator variant="destructive" />
        </MeterTrack>
      </Meter>
    </div>
  ),
};
