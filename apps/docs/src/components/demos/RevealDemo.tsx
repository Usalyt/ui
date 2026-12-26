import * as React from "react";
import { Button, Reveal, RevealGroup } from "@usalyt/ui";

const ITEMS = [
  { label: "Tokens", detail: "Tailwind CSS v4 @theme" },
  { label: "Primitives", detail: "88 accessible components" },
  { label: "Blocks", detail: "20 operational layouts" },
];

export function RevealDemo() {
  const [runId, setRunId] = React.useState(0);

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4">
      <RevealGroup
        key={runId}
        stagger={90}
        direction="up"
        className="grid w-full grid-cols-3 gap-3"
      >
        {ITEMS.map((item) => (
          <Reveal key={item.label}>
            <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-4">
              <span className="text-sm font-semibold text-foreground">{item.label}</span>
              <span className="font-mono text-xs text-muted-foreground">{item.detail}</span>
            </div>
          </Reveal>
        ))}
      </RevealGroup>
      <Button variant="outline" size="sm" onClick={() => setRunId((n) => n + 1)}>
        Replay reveal
      </Button>
    </div>
  );
}
