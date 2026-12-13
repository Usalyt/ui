"use client";

import * as React from "react";
import {
  MOTION_DURATION,
  clamp,
  easeOutExpo,
  usePrefersReducedMotion,
} from "../../lib/motion-utils";
import { cn } from "../../lib/utils";

export interface AnimatedNumberProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "children" | "prefix"
> {
  /** Target numeric value to display and animate toward. */
  value: number;
  /** Optional starting numeric value used for the initial mount transition. */
  from?: number;
  /** Transition duration in milliseconds. Set to `0` to update immediately. */
  duration?: number;
  /** Number of decimal places to render when `format` is not supplied. */
  decimals?: number;
  /** BCP 47 locale tag passed to `Intl.NumberFormat` when `format` is omitted. */
  locale?: string;
  /** Custom formatter for the interpolated value. Overrides `decimals` and `locale`. */
  format?: (value: number) => string;
  /** Static content rendered before the formatted number. */
  prefix?: React.ReactNode;
  /** Static content rendered after the formatted number. */
  suffix?: React.ReactNode;
}

export const AnimatedNumber = React.forwardRef<HTMLSpanElement, AnimatedNumberProps>(
  (
    {
      value,
      from,
      duration = MOTION_DURATION.slow,
      decimals = 0,
      locale,
      format,
      prefix,
      suffix,
      className,
      "aria-live": ariaLive = "polite",
      "aria-atomic": ariaAtomic,
      ...props
    },
    ref,
  ) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const hasRaf =
      typeof window !== "undefined" && typeof window.requestAnimationFrame === "function";
    const isImmediate = prefersReducedMotion || duration <= 0 || !Number.isFinite(value) || !hasRaf;

    const initialValue = isImmediate ? value : (from ?? value);
    const [displayValue, setDisplayValue] = React.useState<number>(initialValue);
    const currentValueRef = React.useRef<number>(initialValue);

    // Keep state synchronized before paint when immediate updates or non-finite
    // recovery occur so transitions like `NaN -> 42` or `duration: 0 -> 400`
    // never freeze or flash stale values.
    if ((isImmediate || !Number.isFinite(displayValue)) && !Object.is(displayValue, value)) {
      setDisplayValue(value);
    }

    React.useEffect(() => {
      if (isImmediate) {
        currentValueRef.current = value;
        return;
      }

      const startValue = currentValueRef.current;

      if (!Number.isFinite(startValue) || Object.is(startValue, value)) {
        currentValueRef.current = value;
        return;
      }

      let frameId = 0;
      let startTime: number | null = null;

      const step = (timestamp: number) => {
        if (startTime === null) {
          startTime = timestamp;
        }
        const elapsed = Math.max(0, timestamp - startTime);
        const progress = clamp(elapsed / duration, 0, 1);
        const eased = easeOutExpo(progress);
        const nextValue = progress >= 1 ? value : startValue + (value - startValue) * eased;

        currentValueRef.current = nextValue;
        setDisplayValue(nextValue);

        if (progress < 1) {
          frameId = window.requestAnimationFrame(step);
        }
      };

      frameId = window.requestAnimationFrame(step);

      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }, [value, duration, isImmediate]);

    const numberFormatter = React.useMemo(() => {
      if (format) {
        return null;
      }
      const fractionDigits = Math.max(0, Math.min(20, Math.trunc(decimals)));
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      });
    }, [format, locale, decimals]);

    const formatNumber = React.useCallback(
      (raw: number) => {
        const normalized = Object.is(raw, -0) ? 0 : raw;
        return format
          ? format(normalized)
          : (numberFormatter?.format(normalized) ?? String(normalized));
      },
      [format, numberFormatter],
    );

    const renderedValue = isImmediate || !Number.isFinite(displayValue) ? value : displayValue;
    const formattedDisplay = formatNumber(renderedValue);
    const formattedTarget = formatNumber(value);

    return (
      <span
        ref={ref}
        data-slot="animated-number"
        className={cn("inline-block tabular-nums", className)}
        {...props}
      >
        <span aria-hidden="true">
          {prefix}
          {formattedDisplay}
          {suffix}
        </span>
        <span
          className="sr-only"
          aria-live={ariaLive}
          aria-atomic={ariaAtomic ?? (ariaLive !== "off" ? true : undefined)}
        >
          {prefix}
          {formattedTarget}
          {suffix}
        </span>
      </span>
    );
  },
);
AnimatedNumber.displayName = "AnimatedNumber";
