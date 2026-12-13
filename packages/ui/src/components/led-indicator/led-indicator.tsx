import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export const ledDotVariants = cva(
  "relative inline-block shrink-0 rounded-full transition-opacity duration-(--duration-fast) motion-reduce:transition-none",
  {
    variants: {
      tone: {
        primary: "bg-primary",
        signal: "bg-signal-orange",
        success: "bg-pulse-green",
        warning: "bg-amber-signal",
        danger: "bg-destructive",
        muted: "bg-muted-foreground/60",
      },
      size: {
        xs: "size-1.5",
        sm: "size-2",
        md: "size-2.5",
      },
      state: {
        steady: "",
        pulse: "animate-led-pulse motion-reduce:animate-none",
        blink: "animate-caret-blink motion-reduce:animate-none",
        off: "border border-border bg-muted opacity-55",
      },
    },
    defaultVariants: {
      tone: "primary",
      size: "sm",
      state: "steady",
    },
  },
);

const ledHaloToneVariants = cva(
  "pointer-events-none absolute inset-0 rounded-full animate-dot-ripple motion-reduce:animate-none",
  {
    variants: {
      tone: {
        primary: "bg-primary/45",
        signal: "bg-signal-orange/45",
        success: "bg-pulse-green/45",
        warning: "bg-amber-signal/45",
        danger: "bg-destructive/45",
        muted: "bg-muted-foreground/30",
      },
    },
    defaultVariants: {
      tone: "primary",
    },
  },
);

export interface LedIndicatorProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof ledDotVariants> {
  /** Optional uppercase mono status label rendered alongside the LED. */
  label?: React.ReactNode;
}

export const LedIndicator = React.forwardRef<HTMLSpanElement, LedIndicatorProps>(
  (
    {
      tone = "primary",
      state = "steady",
      size = "sm",
      label,
      role,
      "aria-hidden": ariaHidden,
      className,
      ...props
    },
    ref,
  ) => {
    const resolvedTone = tone ?? "primary";
    const resolvedState = state ?? "steady";
    const resolvedSize = size ?? "sm";
    const isLabeled =
      (label !== undefined && label !== null && label !== "") ||
      Boolean(props["aria-label"]) ||
      Boolean(props["aria-labelledby"]);

    const resolvedRole = role ?? (isLabeled ? "status" : undefined);
    const resolvedAriaHidden = ariaHidden ?? (!isLabeled && !role ? true : undefined);

    return (
      <span
        ref={ref}
        role={resolvedRole}
        aria-hidden={resolvedAriaHidden}
        data-slot="led-indicator"
        data-tone={resolvedTone}
        data-state={resolvedState}
        data-size={resolvedSize}
        className={cn("inline-flex items-center gap-2 align-middle", className)}
        {...props}
      >
        <span aria-hidden="true" className="relative inline-flex items-center justify-center">
          {resolvedState === "pulse" ? (
            <span className={ledHaloToneVariants({ tone: resolvedTone })} />
          ) : null}
          <span
            data-slot="led-indicator-dot"
            className={cn(
              ledDotVariants({
                tone: resolvedState === "off" ? "muted" : resolvedTone,
                size: resolvedSize,
                state: resolvedState,
              }),
              resolvedState !== "off" && "ring-2 ring-foreground/10",
            )}
          />
        </span>
        {label !== undefined && label !== null && label !== "" ? (
          <span
            data-slot="led-indicator-label"
            className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground group-data-[surface=inverted]/widget-frame:text-background/75"
          >
            {label}
          </span>
        ) : null}
      </span>
    );
  },
);
LedIndicator.displayName = "LedIndicator";
