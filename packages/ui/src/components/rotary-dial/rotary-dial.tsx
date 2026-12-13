"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

export type RotaryDialSize = "sm" | "md" | "lg";

const DIAL_SIZES: Record<RotaryDialSize, number> = {
  sm: 96,
  md: 136,
  lg: 176,
};

function getStepPrecision(step: number): number {
  const parts = String(step).split(".");
  return parts.length > 1 ? parts[1].length : 0;
}

function snapAndClamp(raw: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(raw)) return min;
  if (max <= min) return min;
  const safeStep = step > 0 ? step : 1;
  const clamped = Math.min(max, Math.max(min, raw));
  const snapped = min + Math.round((clamped - min) / safeStep) * safeStep;
  const precision = getStepPrecision(safeStep);
  const rounded = Number(snapped.toFixed(precision));
  return Math.min(max, Math.max(min, rounded));
}

export interface RotaryDialProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange"
> {
  /** Controlled numeric value. */
  value?: number;
  /** Uncontrolled initial numeric value. */
  defaultValue?: number;
  /** Minimum value of the dial range. */
  min?: number;
  /** Maximum value of the dial range. */
  max?: number;
  /** Increment step for arrow keys and pointer drags. */
  step?: number;
  /** Larger increment step for PageUp/PageDown keys. Defaults to `step * 10`. */
  largeStep?: number;
  /** Fired whenever the dial value changes. */
  onValueChange?: (value: number) => void;
  /** Visible hardware label and default accessible name. */
  label?: string;
  /** Optional unit suffix appended to the tabular readout (e.g. `"%"`, `"dB"`). */
  unit?: string;
  /** Optional custom value formatter for the center readout and `aria-valuetext`. */
  formatValue?: (value: number) => string;
  /** Visual diameter preset of the dial. */
  size?: RotaryDialSize;
  /** Number of radial tick marks along the 270-degree sweep arc. */
  ticks?: number;
  /** Disables keyboard and pointer interactions. */
  disabled?: boolean;
}

export const RotaryDial = React.forwardRef<HTMLDivElement, RotaryDialProps>(
  (
    {
      value,
      defaultValue,
      min = 0,
      max = 100,
      step = 1,
      largeStep,
      onValueChange,
      label,
      unit = "",
      formatValue,
      size = "md",
      ticks = 24,
      disabled = false,
      "aria-label": ariaLabel,
      className,
      style,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onLostPointerCapture,
      ...props
    },
    ref,
  ) => {
    const safeMin = Number.isFinite(min) ? min : 0;
    const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
    const safeStep = Number.isFinite(step) && step > 0 ? step : 1;
    const safeLargeStep =
      largeStep !== undefined && Number.isFinite(largeStep) && largeStep > 0
        ? largeStep
        : safeStep * 10;

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState<number>(() =>
      snapAndClamp(defaultValue ?? safeMin, safeMin, safeMax, safeStep),
    );
    const [isDragging, setIsDragging] = React.useState(false);

    const dragStateRef = React.useRef<{
      active: boolean;
      pointerId: number | null;
      startX: number;
      startY: number;
      startValue: number;
    }>({
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      startValue: safeMin,
    });

    React.useEffect(() => {
      if (disabled) {
        dragStateRef.current.active = false;
        dragStateRef.current.pointerId = null;
        setIsDragging(false);
      }
    }, [disabled]);

    const currentValue = snapAndClamp(
      isControlled ? value : internalValue,
      safeMin,
      safeMax,
      safeStep,
    );

    const commitValue = React.useCallback(
      (nextRaw: number) => {
        if (disabled) return;
        const next = snapAndClamp(nextRaw, safeMin, safeMax, safeStep);
        if (!isControlled) {
          setInternalValue(next);
        }
        if (!Object.is(next, currentValue)) {
          onValueChange?.(next);
        }
      },
      [disabled, safeMin, safeMax, safeStep, isControlled, currentValue, onValueChange],
    );

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || disabled) return;

      let nextValue: number | null = null;
      switch (event.key) {
        case "ArrowUp":
        case "ArrowRight":
          nextValue = currentValue + safeStep;
          break;
        case "ArrowDown":
        case "ArrowLeft":
          nextValue = currentValue - safeStep;
          break;
        case "PageUp":
          nextValue = currentValue + safeLargeStep;
          break;
        case "PageDown":
          nextValue = currentValue - safeLargeStep;
          break;
        case "Home":
          nextValue = safeMin;
          break;
        case "End":
          nextValue = safeMax;
          break;
        default:
          break;
      }

      if (nextValue !== null) {
        event.preventDefault();
        commitValue(nextValue);
      }
    };

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerDown?.(event);
      if (event.defaultPrevented || disabled) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      event.currentTarget.focus();
      if (typeof event.currentTarget.setPointerCapture === "function") {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore pointer capture errors in synthetic test environments.
        }
      }

      dragStateRef.current = {
        active: true,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        startValue: currentValue,
      };
      setIsDragging(true);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(event);
      if (event.defaultPrevented || disabled || !dragStateRef.current.active) return;
      if (
        dragStateRef.current.pointerId !== null &&
        dragStateRef.current.pointerId !== event.pointerId
      ) {
        return;
      }

      const deltaY = dragStateRef.current.startY - event.clientY;
      const deltaX = event.clientX - dragStateRef.current.startX;
      const combinedDelta = deltaY + deltaX * 0.5;
      const dragRangePx = 150;
      const valueDelta = (combinedDelta / dragRangePx) * (safeMax - safeMin);
      commitValue(dragStateRef.current.startValue + valueDelta);
    };

    const stopDragging = (event: React.PointerEvent<HTMLDivElement>, force = false) => {
      if (
        !force &&
        dragStateRef.current.pointerId !== null &&
        dragStateRef.current.pointerId !== event.pointerId
      ) {
        return;
      }
      if (
        dragStateRef.current.active &&
        typeof event.currentTarget.releasePointerCapture === "function"
      ) {
        try {
          event.currentTarget.releasePointerCapture(event.pointerId);
        } catch {
          // Ignore if capture was not acquired.
        }
      }
      dragStateRef.current.active = false;
      dragStateRef.current.pointerId = null;
      setIsDragging(false);
    };

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerUp?.(event);
      stopDragging(event);
    };

    const handlePointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
      onPointerCancel?.(event);
      stopDragging(event);
    };

    const handleLostPointerCapture = (event: React.PointerEvent<HTMLDivElement>) => {
      onLostPointerCapture?.(event);
      stopDragging(event, true);
    };

    const span = safeMax - safeMin;
    const ratio = span === 0 ? 0 : (currentValue - safeMin) / span;
    const startAngle = -135;
    const sweepAngle = 270;
    const angle = startAngle + ratio * sweepAngle;
    const tickCount = Math.max(4, Math.round(ticks));
    const activeTickThreshold = Math.round(ratio * (tickCount - 1));
    const formattedReadout = formatValue ? formatValue(currentValue) : `${currentValue}${unit}`;
    const pixelSize = DIAL_SIZES[size];
    const resolvedAriaLabel = ariaLabel ?? label ?? "Rotary dial";

    return (
      <div
        data-slot="rotary-dial-container"
        className={cn(
          "inline-flex flex-col items-center gap-2.5 select-none",
          disabled && "opacity-50",
          className,
        )}
      >
        <div
          ref={ref}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={resolvedAriaLabel}
          aria-valuemin={safeMin}
          aria-valuemax={safeMax}
          aria-valuenow={currentValue}
          aria-valuetext={formattedReadout}
          aria-disabled={disabled || undefined}
          data-slot="rotary-dial"
          data-size={size}
          data-dragging={isDragging ? "true" : undefined}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={handleLostPointerCapture}
          style={{ width: pixelSize, height: pixelSize, ...style }}
          className={cn(
            "relative flex items-center justify-center rounded-full touch-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            disabled ? "cursor-not-allowed" : "cursor-ns-resize",
          )}
          {...props}
        >
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 140 140"
            className="pointer-events-none h-full w-full"
          >
            {Array.from({ length: tickCount }).map((_, index) => {
              const tickAngle = startAngle + (index / (tickCount - 1)) * sweepAngle;
              const isMajor = index === 0 || index === tickCount - 1 || index % 4 === 0;
              const isActive = ratio > 0 ? index <= activeTickThreshold : index === 0;

              return (
                <line
                  key={index}
                  x1="70"
                  y1={isMajor ? "6" : "9"}
                  x2="70"
                  y2="16"
                  strokeWidth={isMajor ? 2 : 1.25}
                  strokeLinecap="round"
                  transform={`rotate(${tickAngle} 70 70)`}
                  className={cn(
                    "transition-colors duration-(--duration-instant) motion-reduce:transition-none",
                    isActive ? "stroke-primary" : "stroke-foreground/25",
                  )}
                />
              );
            })}
          </svg>

          {/* Machined knob core */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[18%] flex items-center justify-center rounded-full border border-border bg-card shadow-(--shadow-subtle-2)"
          >
            {/* Rotating indicator notch */}
            <div
              data-slot="rotary-dial-pointer"
              style={{ transform: `rotate(${angle}deg)` }}
              className={cn(
                "absolute inset-0 flex justify-center pt-2",
                !isDragging &&
                  "transition-transform duration-(--duration-instant) ease-mechanical motion-reduce:transition-none",
              )}
            >
              <span className="h-2.5 w-1 rounded-full bg-primary" />
            </div>

            <span
              data-slot="rotary-dial-value"
              className={cn(
                "font-mono font-semibold tracking-tight tabular-nums text-foreground",
                size === "sm" && "text-xs",
                size === "md" && "text-sm",
                size === "lg" && "text-lg",
              )}
            >
              {formattedReadout}
            </span>
          </div>
        </div>

        {label ? (
          <span
            data-slot="rotary-dial-label"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
          >
            {label}
          </span>
        ) : null}
      </div>
    );
  },
);
RotaryDial.displayName = "RotaryDial";
