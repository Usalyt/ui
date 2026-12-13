import * as React from "react";
import { RotaryDial } from "@usalyt/ui";

export function RotaryDialDemo() {
  const [gain, setGain] = React.useState(64);

  return (
    <div className="flex flex-wrap items-center justify-center gap-8">
      <RotaryDial
        value={gain}
        onValueChange={setGain}
        min={0}
        max={100}
        step={2}
        label="GAIN"
        unit="%"
        size="md"
      />
      <RotaryDial defaultValue={42} min={0} max={100} label="FILTER" unit="Hz" size="sm" />
    </div>
  );
}
