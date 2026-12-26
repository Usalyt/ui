import * as React from "react";
import { LedIndicator, Ticker, TickerItem } from "@usalyt/ui";

export function TickerDemo() {
  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-lg border border-border bg-card py-2">
      <Ticker speed="normal" pauseOnHover>
        <TickerItem className="flex items-center gap-2 px-4 font-mono text-xs text-foreground">
          <LedIndicator tone="success" size="xs" />
          <span>EU-WEST-1 · 18ms</span>
        </TickerItem>
        <TickerItem className="flex items-center gap-2 px-4 font-mono text-xs text-foreground">
          <LedIndicator tone="primary" size="xs" />
          <span>US-EAST-1 · 24ms</span>
        </TickerItem>
        <TickerItem className="flex items-center gap-2 px-4 font-mono text-xs text-foreground">
          <LedIndicator tone="warning" size="xs" />
          <span>AP-SOUTH-1 · 61ms</span>
        </TickerItem>
        <TickerItem className="flex items-center gap-2 px-4 font-mono text-xs text-foreground">
          <LedIndicator tone="success" size="xs" />
          <span>REGISTRY · 112 ITEMS OK</span>
        </TickerItem>
      </Ticker>
    </div>
  );
}
