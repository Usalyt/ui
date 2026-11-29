import React from "react";
import { Progress } from "@usalyt/ui";

export function ProgressDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Solid</span>
          <span className="font-mono tabular-nums">68%</span>
        </div>
        <Progress value={68} pattern="solid" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Hatched track</span>
          <span className="font-mono tabular-nums">85%</span>
        </div>
        <Progress value={85} size="lg" pattern="hatched" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Barcode ticks</span>
          <span className="font-mono tabular-nums">71%</span>
        </div>
        <Progress value={71} pattern="ticks" />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Dot matrix</span>
          <span className="font-mono tabular-nums">82%</span>
        </div>
        <Progress value={82} pattern="dots" />
      </div>
    </div>
  );
}
