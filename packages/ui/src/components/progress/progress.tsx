import * as React from "react";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export const progressVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-secondary transition-[background-color,opacity] duration-200",
  {
    variants: {
      size: {
        sm: "h-1.5",
        md: "h-3",
        lg: "h-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export const indicatorVariants = cva(
  "h-full w-full flex-1 transition-[transform,background-color] duration-300 ease-out",
  {
    variants: {
      variant: {
        default: "bg-primary",
        neutral: "bg-muted-foreground",
        success: "bg-pulse-green-foreground",
        warning: "bg-amber-signal-foreground",
        destructive: "bg-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const FILL_CLASSES: Record<NonNullable<ProgressProps["variant"]>, string> = {
  default: "bg-primary",
  neutral: "bg-foreground",
  success: "bg-pulse-green-foreground",
  warning: "bg-amber-signal-foreground",
  destructive: "bg-destructive",
};

export interface ProgressProps
  extends Omit<React.ComponentPropsWithoutRef<typeof BaseProgress.Root>, "value">,
    VariantProps<typeof progressVariants> {
  value?: number;
  variant?: "default" | "neutral" | "success" | "warning" | "destructive";
  /** Graphite industrial progress patterns: solid (default), hatched track, vertical barcode ticks, or circular dot matrix. */
  pattern?: "solid" | "hatched" | "ticks" | "dots";
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      size = "md",
      variant = "default",
      pattern = "solid",
      ...props
    },
    ref
  ) => {
    const clamped = Math.min(100, Math.max(0, value));
    const fillClass = FILL_CLASSES[variant];

    if (pattern === "ticks") {
      const tickCount = 32;
      const activeTicks = Math.round((clamped / 100) * tickCount);
      const tickHeight = size === "sm" ? "h-4" : size === "lg" ? "h-9" : "h-6";
      return (
        <BaseProgress.Root
          ref={ref}
          data-slot="progress"
          data-pattern="ticks"
          value={clamped}
          className={cn("flex w-full items-center gap-[3px]", tickHeight, className)}
          {...props}
        >
          {Array.from({ length: tickCount }).map((_, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={cn(
                "h-full flex-1 rounded-[1px] transition-colors duration-200",
                idx < activeTicks ? fillClass : "bg-foreground/15"
              )}
            />
          ))}
        </BaseProgress.Root>
      );
    }

    if (pattern === "dots") {
      const dotCount = 16;
      const activeDots = Math.round((clamped / 100) * dotCount);
      const dotSize = size === "sm" ? "h-2.5 w-2.5" : size === "lg" ? "h-4 w-4" : "h-3.5 w-3.5";
      return (
        <BaseProgress.Root
          ref={ref}
          data-slot="progress"
          data-pattern="dots"
          value={clamped}
          className={cn("flex w-full flex-wrap items-center gap-1.5", className)}
          {...props}
        >
          {Array.from({ length: dotCount }).map((_, idx) => (
            <span
              key={idx}
              aria-hidden="true"
              className={cn(
                "rounded-full transition-colors duration-200",
                dotSize,
                idx < activeDots
                  ? fillClass
                  : "border border-border bg-graphite-hatch"
              )}
            />
          ))}
        </BaseProgress.Root>
      );
    }

    return (
      <BaseProgress.Root
        ref={ref}
        data-slot="progress"
        data-pattern={pattern}
        value={clamped}
        className={cn(
          progressVariants({ size }),
          pattern === "hatched" && "border border-border bg-graphite-hatch",
          className
        )}
        {...props}
      >
        <BaseProgress.Track className="h-full w-full">
          <BaseProgress.Indicator
            data-slot="progress-indicator"
            className={cn(
              indicatorVariants({ variant }),
              pattern === "hatched" && "rounded-full"
            )}
            style={{ transform: `translateX(-${100 - clamped}%)` }}
          />
        </BaseProgress.Track>
      </BaseProgress.Root>
    );
  }
);
Progress.displayName = "Progress";
