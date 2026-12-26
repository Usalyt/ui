import * as React from "react";
import { AnimatedNumber, Button } from "@usalyt/ui";

export function AnimatedNumberDemo() {
  const [value, setValue] = React.useState(1248.6);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="font-mono text-4xl font-semibold tracking-tight text-foreground tabular-nums">
        <AnimatedNumber value={value} decimals={1} prefix="$" suffix="K" duration={450} />
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setValue((v) => v + 250.5)}>
          +250.5K
        </Button>
        <Button variant="outline" size="sm" onClick={() => setValue(1248.6)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
