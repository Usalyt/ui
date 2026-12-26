import * as React from "react";
import { SegmentedMeter } from "@usalyt/ui";

export function SegmentedMeterDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <SegmentedMeter
        value={74}
        max={100}
        segments={18}
        variant="ticks"
        tone="primary"
        label="CPU LOAD"
      />
      <SegmentedMeter
        value={58}
        max={100}
        segments={14}
        variant="dots"
        tone="success"
        label="MEMORY BUS"
      />
      <SegmentedMeter
        value={84}
        max={100}
        segments={12}
        variant="blocks"
        tone="warning"
        label="THERMAL"
      />
      <SegmentedMeter
        value={42}
        max={100}
        segments={12}
        variant="hatched"
        tone="default"
        label="DISK I/O"
      />
    </div>
  );
}
