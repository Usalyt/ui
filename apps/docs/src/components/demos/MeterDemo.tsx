import * as React from "react";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@usalyt/ui";

export function MeterDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <Meter value={72} min={0} max={100}>
        <div className="flex items-center justify-between text-xs">
          <MeterLabel>Memory usage</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack size="md">
          <MeterIndicator variant="default" />
        </MeterTrack>
      </Meter>

      <Meter value={92} min={0} max={100}>
        <div className="flex items-center justify-between text-xs">
          <MeterLabel>Thermal budget</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack size="sm">
          <MeterIndicator variant="warning" />
        </MeterTrack>
      </Meter>
    </div>
  );
}
