import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RotaryDial } from "./rotary-dial";

const meta: Meta<typeof RotaryDial> = {
  title: "Primitives/RotaryDial",
  component: RotaryDial,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Interactive: Story = {
  render: () => {
    const [gain, setGain] = React.useState(64);
    const [density, setDensity] = React.useState(35);

    return (
      <div className="flex flex-wrap items-center gap-10 rounded-xl border border-border bg-card p-8">
        <RotaryDial
          value={gain}
          onValueChange={setGain}
          min={0}
          max={100}
          unit="%"
          label="Master Gain"
          size="md"
        />
        <RotaryDial
          value={density}
          onValueChange={setDensity}
          min={0}
          max={100}
          step={5}
          unit="%"
          label="Grid Density"
          size="sm"
        />
        <RotaryDial
          defaultValue={440}
          min={20}
          max={2000}
          step={10}
          unit="Hz"
          label="Filter"
          size="lg"
        />
      </div>
    );
  },
};
