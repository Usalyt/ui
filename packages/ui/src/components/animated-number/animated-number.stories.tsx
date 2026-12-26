import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AnimatedNumber } from "./animated-number";

const meta: Meta<typeof AnimatedNumber> = {
  title: "Motion/AnimatedNumber",
  component: AnimatedNumber,
  tags: ["autodocs"],
  argTypes: {
    value: { control: "number" },
    duration: { control: { type: "number", min: 0, max: 2000, step: 50 } },
    decimals: { control: { type: "number", min: 0, max: 4, step: 1 } },
    prefix: { control: "text" },
    suffix: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    from: 0,
    value: 1248,
    duration: 600,
    locale: "en-US",
    className: "text-heading font-mono text-foreground",
  },
};

export const TelemetryReadout: Story = {
  render: () => {
    const [metric, setMetric] = React.useState(68.4);

    return (
      <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-surface-raised p-6">
        <div className="text-label uppercase tracking-wider text-muted-foreground">Signal Gain</div>
        <AnimatedNumber
          value={metric}
          decimals={1}
          locale="en-US"
          suffix=" dB"
          className="font-mono text-heading text-foreground"
        />
        <div className="flex gap-2">
          {[24.0, 68.4, 92.7, 118.2].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setMetric(preset)}
              className="rounded-sm border border-border bg-secondary px-3 py-1 text-caption font-medium text-secondary-foreground hover:bg-accent"
            >
              {preset} dB
            </button>
          ))}
        </div>
      </div>
    );
  },
};

export const CurrencyFormat: Story = {
  args: {
    from: 0,
    value: 48920.75,
    decimals: 2,
    locale: "en-US",
    prefix: "$",
    duration: 700,
    className: "text-heading-sm font-semibold text-foreground",
  },
};

export const InstantNoAnimation: Story = {
  args: {
    value: 99.95,
    decimals: 2,
    suffix: "%",
    duration: 0,
    className: "font-mono text-subheading text-foreground",
  },
};
