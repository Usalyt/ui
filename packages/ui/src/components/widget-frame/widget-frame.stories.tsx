import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LedIndicator } from "../led-indicator";
import {
  WidgetFrame,
  WidgetFrameContent,
  WidgetFrameFooter,
  WidgetFrameHeader,
  WidgetFrameMeta,
  WidgetFrameTitle,
} from "./widget-frame";

const meta: Meta<typeof WidgetFrame> = {
  title: "Primitives/WidgetFrame",
  component: WidgetFrame,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <WidgetFrame size="1x1" surface="default">
        <WidgetFrameHeader status={<LedIndicator tone="success" state="pulse" label="LIVE" />}>
          <WidgetFrameTitle dotMatrix>TELEMETRY</WidgetFrameTitle>
          <WidgetFrameMeta>NODE-01 · UTC</WidgetFrameMeta>
        </WidgetFrameHeader>
        <WidgetFrameContent>
          <span className="font-mono text-4xl font-semibold tabular-nums text-foreground">
            99.98%
          </span>
        </WidgetFrameContent>
        <WidgetFrameFooter>
          <span>UPTIME</span>
          <span>30D</span>
        </WidgetFrameFooter>
      </WidgetFrame>

      <WidgetFrame size="1x1" surface="inverted">
        <WidgetFrameHeader status={<LedIndicator tone="signal" state="steady" />}>
          <WidgetFrameTitle dotMatrix>SIGNAL BUS</WidgetFrameTitle>
          <WidgetFrameMeta>CH 04 · 48KHZ</WidgetFrameMeta>
        </WidgetFrameHeader>
        <WidgetFrameContent>
          <span className="font-mono text-4xl font-semibold tabular-nums text-background">
            -3.2 dB
          </span>
        </WidgetFrameContent>
        <WidgetFrameFooter>
          <span>PEAK HOLD</span>
          <span>LOCKED</span>
        </WidgetFrameFooter>
      </WidgetFrame>

      <WidgetFrame size="2x1" surface="matrix" border="stark" className="sm:col-span-2">
        <WidgetFrameHeader status={<LedIndicator tone="primary" state="blink" label="SYNC" />}>
          <WidgetFrameTitle dotMatrix>MATRIX PANEL</WidgetFrameTitle>
          <WidgetFrameMeta>STARK BORDER · DOT SURFACE</WidgetFrameMeta>
        </WidgetFrameHeader>
        <WidgetFrameContent>
          <p className="m-0 font-mono text-xs text-muted-foreground">
            Container-query instrument card with hairline or stark hardware borders.
          </p>
        </WidgetFrameContent>
      </WidgetFrame>
    </div>
  ),
};
