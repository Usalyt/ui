import * as React from "react";
import { Button, MatrixText } from "@usalyt/ui";

export function MatrixTextDemo() {
  const [active, setActive] = React.useState(false);

  return (
    <div className="flex flex-col items-center gap-4">
      <MatrixText
        as="h3"
        text="USALYT OS // 112 ITEMS"
        trigger="manual"
        active={active}
        onComplete={() => setActive(false)}
        className="m-0 font-mono text-xl font-semibold tracking-wider text-foreground"
      />
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => setActive(true)}>
          Trigger scramble
        </Button>
        <MatrixText
          text="Hover to decode"
          trigger="hover"
          className="cursor-pointer font-mono text-xs text-primary"
        />
      </div>
    </div>
  );
}
