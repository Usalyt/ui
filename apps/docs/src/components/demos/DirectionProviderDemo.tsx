import * as React from "react";
import { Button, DirectionProvider, useDirection } from "@usalyt/ui";

function DirectionReadout() {
  const dir = useDirection();
  return (
    <div
      dir={dir}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 text-sm"
    >
      <span className="font-medium text-foreground">
        {dir === "rtl" ? "اتجاه الواجهة من اليمين إلى اليسار" : "Left-to-right interface flow"}
      </span>
      <span className="rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-xs uppercase text-muted-foreground">
        {dir}
      </span>
    </div>
  );
}

export function DirectionProviderDemo() {
  const [direction, setDirection] = React.useState<"ltr" | "rtl">("ltr");

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center gap-2">
        <Button
          variant={direction === "ltr" ? "default" : "outline"}
          size="sm"
          onClick={() => setDirection("ltr")}
        >
          LTR
        </Button>
        <Button
          variant={direction === "rtl" ? "default" : "outline"}
          size="sm"
          onClick={() => setDirection("rtl")}
        >
          RTL
        </Button>
      </div>
      <DirectionProvider direction={direction}>
        <DirectionReadout />
      </DirectionProvider>
    </div>
  );
}
