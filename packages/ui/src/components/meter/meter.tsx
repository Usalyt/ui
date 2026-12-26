"use client";

import * as React from "react";
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export type MeterProps = React.ComponentPropsWithoutRef<typeof BaseMeter.Root>;

export const Meter = React.forwardRef<HTMLDivElement, MeterProps>(
  ({ className, ...props }, ref) => (
    <BaseMeter.Root
      ref={ref}
      data-slot="meter"
      className={
        typeof className === "function"
          ? (state) => cn("flex w-full flex-col gap-1.5", className(state))
          : cn("flex w-full flex-col gap-1.5", className)
      }
      {...props}
    />
  ),
);
Meter.displayName = "Meter";

export type MeterLabelProps = React.ComponentPropsWithoutRef<typeof BaseMeter.Label>;

export const MeterLabel = React.forwardRef<HTMLSpanElement, MeterLabelProps>(
  ({ className, ...props }, ref) => (
    <BaseMeter.Label
      ref={ref}
      data-slot="meter-label"
      className={
        typeof className === "function"
          ? (state) => cn("text-xs font-medium text-foreground", className(state))
          : cn("text-xs font-medium text-foreground", className)
      }
      {...props}
    />
  ),
);
MeterLabel.displayName = "MeterLabel";

export type MeterValueProps = React.ComponentPropsWithoutRef<typeof BaseMeter.Value>;

export const MeterValue = React.forwardRef<HTMLSpanElement, MeterValueProps>(
  ({ className, ...props }, ref) => (
    <BaseMeter.Value
      ref={ref}
      data-slot="meter-value"
      className={
        typeof className === "function"
          ? (state) => cn("font-mono text-xs tabular-nums text-muted-foreground", className(state))
          : cn("font-mono text-xs tabular-nums text-muted-foreground", className)
      }
      {...props}
    />
  ),
);
MeterValue.displayName = "MeterValue";

export const meterTrackVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-secondary transition-colors duration-200 motion-reduce:transition-none",
  {
    variants: {
      size: {
        sm: "h-1.5",
        md: "h-2.5",
        lg: "h-4",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface MeterTrackProps
  extends
    React.ComponentPropsWithoutRef<typeof BaseMeter.Track>,
    VariantProps<typeof meterTrackVariants> {}

export const MeterTrack = React.forwardRef<HTMLDivElement, MeterTrackProps>(
  ({ className, size, ...props }, ref) => (
    <BaseMeter.Track
      ref={ref}
      data-slot="meter-track"
      className={
        typeof className === "function"
          ? (state) => cn(meterTrackVariants({ size }), className(state))
          : cn(meterTrackVariants({ size }), className)
      }
      {...props}
    />
  ),
);
MeterTrack.displayName = "MeterTrack";

export const meterIndicatorVariants = cva(
  "h-full rounded-full transition-[width,background-color] duration-200 ease-out motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "bg-primary",
        neutral: "bg-foreground",
        success: "bg-pulse-green-foreground",
        warning: "bg-amber-signal-foreground",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface MeterIndicatorProps
  extends
    React.ComponentPropsWithoutRef<typeof BaseMeter.Indicator>,
    VariantProps<typeof meterIndicatorVariants> {}

export const MeterIndicator = React.forwardRef<HTMLDivElement, MeterIndicatorProps>(
  ({ className, variant, ...props }, ref) => (
    <BaseMeter.Indicator
      ref={ref}
      data-slot="meter-indicator"
      className={
        typeof className === "function"
          ? (state) => cn(meterIndicatorVariants({ variant }), className(state))
          : cn(meterIndicatorVariants({ variant }), className)
      }
      {...props}
    />
  ),
);
MeterIndicator.displayName = "MeterIndicator";
