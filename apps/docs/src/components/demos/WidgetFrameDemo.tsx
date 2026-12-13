import * as React from "react";
import {
  DotMatrixDisplay,
  LedIndicator,
  WidgetFrame,
  WidgetFrameContent,
  WidgetFrameFooter,
  WidgetFrameHeader,
  WidgetFrameMeta,
  WidgetFrameTitle,
} from "@usalyt/ui";

export function WidgetFrameDemo() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <WidgetFrame surface="default" border="hairline">
        <WidgetFrameHeader status={<LedIndicator tone="success" state="pulse" label="ONLINE" />}>
          <div>
            <WidgetFrameTitle>Telemetry Node</WidgetFrameTitle>
            <WidgetFrameMeta>REGION EU-01</WidgetFrameMeta>
          </div>
        </WidgetFrameHeader>
        <WidgetFrameContent className="px-5 py-3">
          <div className="font-mono text-2xl font-semibold tabular-nums text-foreground">
            99.98%
          </div>
        </WidgetFrameContent>
        <WidgetFrameFooter className="px-5 pb-4 text-xs text-muted-foreground">
          Zero packet loss over 24h
        </WidgetFrameFooter>
      </WidgetFrame>

      <WidgetFrame surface="inverted" border="stark">
        <WidgetFrameHeader status={<LedIndicator tone="primary" state="steady" />}>
          <div>
            <WidgetFrameTitle dotMatrix>SYSTEM CLOCK</WidgetFrameTitle>
            <WidgetFrameMeta>UTC+00</WidgetFrameMeta>
          </div>
        </WidgetFrameHeader>
        <WidgetFrameContent className="px-5 py-3">
          <DotMatrixDisplay value="14:08" tone="primary" />
        </WidgetFrameContent>
        <WidgetFrameFooter className="px-5 pb-4 font-mono text-xs opacity-75">
          SYNC LOCKED
        </WidgetFrameFooter>
      </WidgetFrame>
    </div>
  );
}
