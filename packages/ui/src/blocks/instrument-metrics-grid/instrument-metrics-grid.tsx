"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

export interface InstrumentMetricsGridProps {
  /** Percentage (0–100) for the vertical barcode tick meter. */
  tickValue?: number;
  tickLabel?: string;
  tickShortcut?: string;
  /** Percentage (0–100) for the circular dot-matrix pattern meter. */
  dotValue?: number;
  dotLabel?: string;
  /** Angle (0–360) for the inverted radial repeat dial indicator. */
  dialAngle?: number;
  dialTitle?: string;
  dialSubtitle?: string;
  /** Series values (0–100) for the hatched telemetry area curve. */
  curvePoints?: number[];
  curveTitle?: string;
  curveMeta?: string;
  className?: string;
}

const DEFAULT_CURVE = [28, 52, 42, 68, 55, 86, 62, 74];

/**
 * Graphite industrial instrument showcase block featuring four tactile graphic
 * meters built purely with inline SVG and CSS custom properties:
 * 1. Vertical Barcode Tick Meter
 * 2. Circular Dot-Matrix Pattern Meter
 * 3. Inverted Radial Repeat Dial
 * 4. Diagonal-Hatched Area Telemetry Curve
 */
export function InstrumentMetricsGrid({
  tickValue = 71,
  tickLabel = "Coverage index",
  tickShortcut = "⌘ + D",
  dotValue = 82,
  dotLabel = "Pattern integrity",
  dialAngle = 140,
  dialTitle = "Radial repeat",
  dialSubtitle = "Calibrated",
  curvePoints = DEFAULT_CURVE,
  curveTitle = "Latency curve",
  curveMeta = "p95 · 42ms",
  className,
}: InstrumentMetricsGridProps) {
  const hatchPatternId = React.useId();

  const clampedTick = Math.min(100, Math.max(0, tickValue));
  const clampedDot = Math.min(100, Math.max(0, dotValue));

  const totalTicks = 28;
  const filledTicks = Math.round((clampedTick / 100) * totalTicks);

  const totalDots = 24; // 3 rows x 8 columns
  const filledDots = Math.round((clampedDot / 100) * totalDots);

  const normalizedPoints = curvePoints.length >= 2 ? curvePoints : DEFAULT_CURVE;
  const svgW = 240;
  const svgH = 110;
  const stepX = svgW / (normalizedPoints.length - 1);
  const coords = normalizedPoints.map((val, idx) => ({
    x: idx * stepX,
    y: svgH - 12 - (Math.min(100, Math.max(0, val)) / 100) * (svgH - 26),
  }));

  const linePath = coords
    .map((pt, idx) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = coords[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    })
    .join(" ");
  const areaPath = `${linePath} L ${svgW} ${svgH} L 0 ${svgH} Z`;
  const peakPoint = coords.reduce((best, pt) => (pt.y < best.y ? pt : best), coords[0]);

  const dialRad = ((dialAngle - 90) * Math.PI) / 180;
  const markerX = 80 + Math.cos(dialRad) * 56;
  const markerY = 80 + Math.sin(dialRad) * 56;

  return (
    <div className={cn("@container w-full", className)}>
      <div className="grid w-full grid-cols-1 gap-5 @md:grid-cols-2 @4xl:grid-cols-4">
        {/* Tile 1: Barcode Tick Meter (71% ⌘ + D) */}
        <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-4xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
                {clampedTick}%
              </span>
              <span className="text-xs font-medium text-muted-foreground">{tickLabel}</span>
            </div>
            <kbd className="shrink-0 whitespace-nowrap rounded-md border border-border bg-secondary px-2 py-1 font-mono text-[11px] font-medium text-foreground">
              {tickShortcut}
            </kbd>
          </div>

          <div
            aria-label={`${tickLabel}: ${clampedTick}%`}
            role="img"
            className="flex h-20 w-full items-end gap-[3px] pt-2"
          >
            {Array.from({ length: totalTicks }).map((_, idx) => {
              const isActive = idx < filledTicks;
              return (
                <span
                  key={idx}
                  className={cn(
                    "flex-1 rounded-[1px] transition-colors duration-200",
                    isActive ? "h-full bg-primary" : "h-3/4 bg-foreground/20",
                  )}
                />
              );
            })}
          </div>
        </article>

        {/* Tile 2: Dot-Matrix Pattern Meter (82% Pattern Hero) */}
        <article className="flex flex-col justify-between gap-6 rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-4xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {clampedDot}%
            </span>
            <span className="text-xs font-medium text-muted-foreground">{dotLabel}</span>
          </div>

          <div
            aria-label={`${dotLabel}: ${clampedDot}%`}
            role="img"
            className="grid grid-cols-8 gap-2"
          >
            {Array.from({ length: totalDots }).map((_, idx) => {
              const isActive = idx < filledDots;
              return (
                <span
                  key={idx}
                  className={cn(
                    "aspect-square w-full rounded-full transition-colors duration-200",
                    isActive ? "bg-primary" : "border border-border bg-graphite-hatch",
                  )}
                />
              );
            })}
          </div>
        </article>

        {/* Tile 3: Inverted Radial Repeat Dial */}
        <article className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-foreground bg-foreground p-6 text-background">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg
              viewBox="0 0 160 160"
              className="h-full w-full"
              role="img"
              aria-label={`${dialTitle} indicator at ${dialAngle} degrees`}
            >
              {Array.from({ length: 48 }).map((_, idx) => {
                const deg = (idx / 48) * 360;
                const isMajor = idx % 4 === 0;
                return (
                  <line
                    key={idx}
                    x1="80"
                    y1={isMajor ? "14" : "18"}
                    x2="80"
                    y2="28"
                    stroke="currentColor"
                    strokeOpacity={isMajor ? 0.65 : 0.25}
                    strokeWidth={isMajor ? 1.5 : 1}
                    transform={`rotate(${deg} 80 80)`}
                  />
                );
              })}
              <circle
                cx="80"
                cy="80"
                r="56"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <circle
                cx={markerX}
                cy={markerY}
                r="8.5"
                fill="var(--color-primary)"
                stroke="var(--color-foreground)"
                strokeWidth="2.5"
              />
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-sm font-semibold leading-tight text-background">
                {dialTitle}
              </span>
              <span className="mt-1 font-mono text-[11px] text-background/70">{dialSubtitle}</span>
            </div>
          </div>
        </article>

        {/* Tile 4: Hatched Area Telemetry Curve */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-base font-semibold tracking-tight text-foreground">
                {curveTitle}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {curveMeta}
              </span>
            </div>
            <span aria-hidden="true" className="mt-1 h-2.5 w-2.5 rounded-full bg-primary" />
          </div>

          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-28 w-full overflow-visible"
            role="img"
            aria-label={`${curveTitle} hatched telemetry chart`}
          >
            <defs>
              <pattern
                id={hatchPatternId}
                width="6"
                height="6"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="6"
                  stroke="var(--color-foreground)"
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                />
              </pattern>
            </defs>
            <path d={areaPath} fill={`url(#${hatchPatternId})`} />
            <path
              d={linePath}
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2.25"
              strokeLinecap="round"
            />
            <circle
              cx={peakPoint.x}
              cy={peakPoint.y}
              r="5"
              fill="var(--color-primary)"
              stroke="var(--color-card)"
              strokeWidth="2.5"
            />
          </svg>
        </article>
      </div>
    </div>
  );
}
