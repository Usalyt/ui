import * as React from "react";
import { LedIndicator } from "@usalyt/ui";

export function LedIndicatorDemo() {
  return (
    <div className="flex flex-wrap items-center gap-6">
      <LedIndicator tone="success" state="pulse" label="ONLINE" />
      <LedIndicator tone="primary" state="steady" label="ACTIVE" />
      <LedIndicator tone="warning" state="blink" label="SYNCING" />
      <LedIndicator tone="danger" state="steady" label="FAULT" />
      <LedIndicator tone="muted" state="off" label="STANDBY" />
    </div>
  );
}
