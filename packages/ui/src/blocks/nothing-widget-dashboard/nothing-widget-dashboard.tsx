"use client";

import * as React from "react";
import { Activity, Cpu, Radio, Sliders } from "lucide-react";
import { cn } from "../../lib/utils";
import { AnimatedNumber } from "../../components/animated-number";
import { Badge } from "../../components/badge";
import { RadialGauge, Sparkline } from "../../components/chart";
import { DotMatrixDisplay } from "../../components/dot-matrix-display";
import { LedIndicator } from "../../components/led-indicator";
import { RotaryDial } from "../../components/rotary-dial";
import { SegmentedMeter } from "../../components/segmented-meter";
import { Switch } from "../../components/switch";
import { Ticker, TickerItem } from "../../components/ticker";
import {
  WidgetFrame,
  WidgetFrameContent,
  WidgetFrameFooter,
  WidgetFrameHeader,
  WidgetFrameMeta,
  WidgetFrameTitle,
} from "../../components/widget-frame";

export interface HardwareDeckSwitch {
  id: string;
  label: string;
  code: string;
  enabled: boolean;
  tone?: "primary" | "signal" | "success" | "warning";
}

export interface NothingWidgetDashboardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Clock or uptime string displayed on the inverted dot-matrix widget. */
  clockValue?: string;
  /** Subtitle metadata for the dot-matrix clock widget. */
  uptimeLabel?: string;
  /** Initial CPU load percentage (0–100). */
  cpuLoad?: number;
  /** Initial memory bus utilization percentage (0–100). */
  memoryLoad?: number;
  /** Initial thermal headroom percentage (0–100). */
  thermalLoad?: number;
  /** Initial value for the interactive precision gain rotary dial (0–100). */
  initialGain?: number;
  /** Telemetry sparkline series. */
  telemetrySeries?: number[];
  /** Initial toggle states for the hardware control deck. */
  initialSwitches?: HardwareDeckSwitch[];
}

const DEFAULT_TELEMETRY = [24, 31, 29, 46, 42, 58, 53, 69, 64, 78, 72, 84];

const DEFAULT_SWITCHES: HardwareDeckSwitch[] = [
  { id: "telemetry", label: "Live Telemetry", code: "BUS-01", enabled: true, tone: "success" },
  { id: "matrix-sync", label: "Glyph Clock Sync", code: "CLK-02", enabled: true, tone: "signal" },
  { id: "low-power", label: "Silent Thermal", code: "PWR-03", enabled: false, tone: "warning" },
];

export const NothingWidgetDashboard = React.forwardRef<HTMLDivElement, NothingWidgetDashboardProps>(
  (
    {
      clockValue = "09:42",
      uptimeLabel = "UPTIME 99.98% · UTC",
      cpuLoad = 64,
      memoryLoad = 78,
      thermalLoad = 48,
      initialGain = 62,
      telemetrySeries = DEFAULT_TELEMETRY,
      initialSwitches = DEFAULT_SWITCHES,
      className,
      ...props
    },
    ref,
  ) => {
    const [gain, setGain] = React.useState<number>(initialGain);
    const [switches, setSwitches] = React.useState<HardwareDeckSwitch[]>(initialSwitches);

    const activeSwitchCount = switches.filter((item) => item.enabled).length;
    const adjustedThroughput = Math.round(
      (telemetrySeries[telemetrySeries.length - 1] ?? 72) * (0.6 + gain / 100),
    );

    const toggleSwitch = (id: string, checked: boolean) => {
      setSwitches((prev) =>
        prev.map((item) => (item.id === id ? { ...item, enabled: checked } : item)),
      );
    };

    return (
      <div
        ref={ref}
        data-slot="nothing-widget-dashboard"
        className={cn("@container w-full space-y-4", className)}
        {...props}
      >
        {/* Top instrument grid */}
        <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-12">
          {/* 1. Inverted Dot-Matrix Clock & Uptime Widget */}
          <WidgetFrame surface="inverted" className="@4xl:col-span-5">
            <WidgetFrameHeader status={<LedIndicator tone="signal" state="pulse" label="SYNC" />}>
              <WidgetFrameTitle dotMatrix>SYSTEM CLOCK</WidgetFrameTitle>
              <WidgetFrameMeta>{uptimeLabel}</WidgetFrameMeta>
            </WidgetFrameHeader>
            <WidgetFrameContent className="items-start py-6">
              <div className="flex items-center gap-4">
                <DotMatrixDisplay glyph="clock" dotSize={3.5} gap={1.5} tone="primary" />
                <DotMatrixDisplay value={clockValue} dotSize={4.5} gap={1.5} />
              </div>
            </WidgetFrameContent>
            <WidgetFrameFooter>
              <span>OS-UNIT // N-01</span>
              <span>NODE NOMINAL</span>
            </WidgetFrameFooter>
          </WidgetFrame>

          {/* 2. System Load Segmented Meters Widget */}
          <WidgetFrame surface="matrix" className="@4xl:col-span-4">
            <WidgetFrameHeader
              status={
                <Badge variant="neutral" className="font-mono text-[10px]">
                  <Cpu className="size-3" aria-hidden="true" />
                  LIVE
                </Badge>
              }
            >
              <WidgetFrameTitle dotMatrix>SYSTEM LOAD</WidgetFrameTitle>
              <WidgetFrameMeta>REAL-TIME UTILIZATION</WidgetFrameMeta>
            </WidgetFrameHeader>
            <WidgetFrameContent className="justify-between gap-4 py-4">
              <SegmentedMeter
                value={cpuLoad}
                segments={20}
                variant="ticks"
                tone="primary"
                label="CPU LOAD"
              />
              <SegmentedMeter
                value={memoryLoad}
                segments={16}
                variant="blocks"
                tone="default"
                label="MEMORY BUS"
              />
              <SegmentedMeter
                value={thermalLoad}
                segments={16}
                variant="hatched"
                tone="success"
                label="THERMAL MARGIN"
              />
            </WidgetFrameContent>
          </WidgetFrame>

          {/* 3. Interactive Precision Rotary Dial Widget */}
          <WidgetFrame surface="default" className="@4xl:col-span-3">
            <WidgetFrameHeader
              status={<Sliders className="size-3.5 text-muted-foreground" aria-hidden="true" />}
            >
              <WidgetFrameTitle dotMatrix>PRECISION GAIN</WidgetFrameTitle>
              <WidgetFrameMeta>ROTARY ENCODER</WidgetFrameMeta>
            </WidgetFrameHeader>
            <WidgetFrameContent className="items-center py-3">
              <RotaryDial
                value={gain}
                onValueChange={setGain}
                min={0}
                max={100}
                step={1}
                unit="%"
                label="Precision Gain"
                size="md"
              />
            </WidgetFrameContent>
            <WidgetFrameFooter>
              <span>OUTPUT</span>
              <span>
                <AnimatedNumber value={adjustedThroughput} suffix=" req/s" />
              </span>
            </WidgetFrameFooter>
          </WidgetFrame>

          {/* 4. Live Telemetry Sparkline & Health Gauge Widget */}
          <WidgetFrame surface="default" className="@4xl:col-span-7">
            <WidgetFrameHeader
              status={<LedIndicator tone="success" state="steady" label="STREAM" />}
            >
              <WidgetFrameTitle dotMatrix>TELEMETRY BUS</WidgetFrameTitle>
              <WidgetFrameMeta>P95 LATENCY & THROUGHPUT</WidgetFrameMeta>
            </WidgetFrameHeader>
            <WidgetFrameContent className="py-4">
              <div className="flex flex-col gap-5 @md:flex-row @md:items-center">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      <AnimatedNumber value={adjustedThroughput} suffix=" ops/s" />
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-pulse-green-foreground">
                      <Activity className="size-3.5" aria-hidden="true" />
                      +12.4%
                    </span>
                  </div>
                  <Sparkline
                    data={telemetrySeries}
                    height={72}
                    showArea
                    showEndDot
                    label="Telemetry throughput sparkline"
                    tone="primary"
                  />
                </div>
                <div className="flex shrink-0 justify-center">
                  <RadialGauge
                    value={Math.min(100, Math.round((100 - cpuLoad + 100 - thermalLoad) / 2 + 30))}
                    size={112}
                    strokeWidth={9}
                    sublabel="HEALTH"
                    tone="success"
                  />
                </div>
              </div>
            </WidgetFrameContent>
          </WidgetFrame>

          {/* 5. Hardware Switch + LED Deck Widget */}
          <WidgetFrame surface="default" className="@4xl:col-span-5">
            <WidgetFrameHeader
              status={
                <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                  {activeSwitchCount}/{switches.length} ON
                </span>
              }
            >
              <WidgetFrameTitle dotMatrix>CONTROL DECK</WidgetFrameTitle>
              <WidgetFrameMeta>HARDWARE CHANNELS</WidgetFrameMeta>
            </WidgetFrameHeader>
            <WidgetFrameContent className="gap-3 py-3">
              {switches.map((channel) => (
                <div
                  key={channel.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-field px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <LedIndicator
                      tone={channel.tone ?? "primary"}
                      state={channel.enabled ? "pulse" : "off"}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {channel.label}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        {channel.code}
                      </div>
                    </div>
                  </div>
                  <Switch
                    aria-label={channel.label}
                    checked={channel.enabled}
                    onCheckedChange={(checked) => toggleSwitch(channel.id, checked)}
                  />
                </div>
              ))}
            </WidgetFrameContent>
          </WidgetFrame>
        </div>

        {/* Bottom live telemetry ticker strip */}
        <Ticker speed="normal" pauseOnHover className="rounded-xl border">
          <TickerItem>
            <Radio className="size-3 text-primary" aria-hidden="true" />
            USALYT INSTRUMENT BUS
          </TickerItem>
          <TickerItem>GAIN {gain}%</TickerItem>
          <TickerItem>CPU {cpuLoad}%</TickerItem>
          <TickerItem>MEM {memoryLoad}%</TickerItem>
          <TickerItem>
            ACTIVE CHANNELS {activeSwitchCount}/{switches.length}
          </TickerItem>
          <TickerItem>THROUGHPUT {adjustedThroughput} OPS/S</TickerItem>
        </Ticker>
      </div>
    );
  },
);
NothingWidgetDashboard.displayName = "NothingWidgetDashboard";
