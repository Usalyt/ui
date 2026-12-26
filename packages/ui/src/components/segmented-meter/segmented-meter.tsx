"use client";

import * as React from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export type SegmentedMeterVariant = "ticks" | "dots" | "blocks" | "hatched";
export type SegmentedMeterTone = "default" | "primary" | "success" | "warning" | "danger";

const activeSegmentToneVariants = cva("", {
  variants: {
    tone: {
      default: "bg-foreground",
      primary: "bg-primary",
      success: "bg-pulse-green",
      warning: "bg-amber-signal",
      danger: "bg-destructive",
    },
  },
  defaultVariants: {
    tone: "primary",
  },
});

const trackLayoutVariants = cva("w-full", {
  variants: {
    variant: {
      ticks: "flex h-8 items-end gap-[3px]",
      dots: "flex items-center gap-1.5",
      blocks: "flex h-3 items-stretch gap-1",
      hatched: "flex h-4 items-stretch gap-1",
    },
  },
  defaultVariants: {
    variant: "blocks",
  },
});

export interface SegmentedMeterProps
  extends
    Omit<React.ComponentPropsWithoutRef<typeof BaseMeter.Root>, "children">,
    VariantProps<typeof activeSegmentToneVariants> {
  /** Number of discrete hardware segments rendered across the track. */
  segments?: number;
  /** Visual segment style. */
  variant?: SegmentedMeterVariant;
  /** Semantic color tone for filled segments. */
  tone?: SegmentedMeterTone;
  /** Optional uppercase mono label connected via Base UI Meter.Label. */
  label?: React.ReactNode;
  /** Show numeric readout on the right side of the header row. Defaults to true when `label` is provided. */
  showValue?: boolean;
  /** Optional custom readout formatter. */
  formatValue?: (value: number, max: number) => React.ReactNode;
}

export const SegmentedMeter = React.forwardRef<HTMLDivElement, SegmentedMeterProps>(
  (
    {
      value,
      min = 0,
      max = 100,
      segments = 16,
      variant = "blocks",
      tone = "primary",
      label,
      showValue,
      formatValue,
      className,
      ...props
    },
    ref,
  ) => {
    const safeMin = Number.isFinite(min) ? min : 0;
    const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
    const safeValue = Number.isFinite(value) ? value : safeMin;
    const clampedValue = Math.min(safeMax, Math.max(safeMin, safeValue));
    const span = safeMax - safeMin;
    const ratio = span === 0 ? 0 : (clampedValue - safeMin) / span;

    const segmentCount = Math.max(1, Math.round(segments));
    const activeCount = Math.round(ratio * segmentCount);
    const shouldShowValue = showValue ?? label !== undefined;
    const showHeader = label !== undefined || shouldShowValue;
    const percentage = Math.round(ratio * 100);

    return (
      <BaseMeter.Root
        ref={ref}
        value={clampedValue}
        min={safeMin}
        max={safeMax}
        data-slot="segmented-meter"
        data-variant={variant}
        data-tone={tone}
        className={cn("flex w-full flex-col gap-2", className)}
        {...props}
      >
        {showHeader ? (
          <div
            data-slot="segmented-meter-header"
            className="flex items-baseline justify-between gap-3"
          >
            {label !== undefined ? (
              <BaseMeter.Label
                data-slot="segmented-meter-label"
                className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground"
              >
                {label}
              </BaseMeter.Label>
            ) : (
              <span />
            )}
            {shouldShowValue ? (
              <BaseMeter.Value
                data-slot="segmented-meter-value"
                className="font-mono text-xs font-semibold tabular-nums text-foreground"
              >
                {(_formatted, raw) => (formatValue ? formatValue(raw, safeMax) : `${percentage}%`)}
              </BaseMeter.Value>
            ) : null}
          </div>
        ) : null}

        <BaseMeter.Track
          data-slot="segmented-meter-track"
          className={cn(trackLayoutVariants({ variant }))}
        >
          <BaseMeter.Indicator className="sr-only" />
          {Array.from({ length: segmentCount }).map((_, index) => {
            const isActive = index < activeCount;

            return (
              <span
                key={index}
                aria-hidden="true"
                data-slot="segmented-meter-segment"
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "transition-colors duration-(--duration-fast) ease-mechanical motion-reduce:transition-none",
                  variant === "ticks" &&
                    cn(
                      "flex-1 rounded-[1px]",
                      isActive ? "h-full" : "h-3/4 bg-foreground/15",
                      isActive && activeSegmentToneVariants({ tone }),
                    ),
                  variant === "dots" &&
                    cn(
                      "size-2.5 flex-1 max-w-3 aspect-square rounded-full",
                      isActive
                        ? activeSegmentToneVariants({ tone })
                        : "border border-border bg-foreground/10",
                    ),
                  variant === "blocks" &&
                    cn(
                      "flex-1 rounded-[2px]",
                      isActive
                        ? activeSegmentToneVariants({ tone })
                        : "border border-border/60 bg-muted",
                    ),
                  variant === "hatched" &&
                    cn(
                      "flex-1 rounded-[2px]",
                      isActive
                        ? activeSegmentToneVariants({ tone })
                        : "border border-border bg-graphite-hatch",
                    ),
                )}
              />
            );
          })}
        </BaseMeter.Track>
      </BaseMeter.Root>
    );
  },
);
SegmentedMeter.displayName = "SegmentedMeter";
