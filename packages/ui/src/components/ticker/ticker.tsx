import * as React from "react";
import { cn } from "../../lib/utils";

export type TickerSpeed = "slow" | "normal" | "fast";
export type TickerDirection = "left" | "right";

const SPEED_DURATIONS: Record<TickerSpeed, string> = {
  slow: "40s",
  normal: "24s",
  fast: "12s",
};

const TICKER_KEYFRAMES_CSS = `
@keyframes usalyt-ticker-marquee {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-100%, 0, 0); }
}
[data-slot="ticker"][data-pause-on-hover="true"]:hover [data-slot="ticker-track"],
[data-slot="ticker"]:focus-within [data-slot="ticker-track"] {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="ticker-track"] {
    animation: none !important;
    transform: none !important;
  }
}
`;

export interface TickerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scroll velocity preset. */
  speed?: TickerSpeed;
  /** Horizontal scroll direction. */
  direction?: TickerDirection;
  /** Pause CSS marquee animation while hovered. */
  pauseOnHover?: boolean;
}

export const Ticker = React.forwardRef<HTMLDivElement, TickerProps>(
  (
    { speed = "normal", direction = "left", pauseOnHover = true, className, children, ...props },
    ref,
  ) => {
    const duration = SPEED_DURATIONS[speed];
    const trackStyle: React.CSSProperties = {
      animationName: "usalyt-ticker-marquee",
      animationDuration: duration,
      animationTimingFunction: "linear",
      animationIterationCount: "infinite",
      animationDirection: direction === "right" ? "reverse" : "normal",
    };

    return (
      <div
        ref={ref}
        data-slot="ticker"
        data-speed={speed}
        data-direction={direction}
        data-pause-on-hover={pauseOnHover ? "true" : "false"}
        className={cn(
          "relative flex w-full overflow-hidden border-y border-border bg-secondary/40 py-2 select-none",
          className,
        )}
        {...props}
      >
        <style>{TICKER_KEYFRAMES_CSS}</style>
        <div
          data-slot="ticker-track"
          style={trackStyle}
          className="flex min-w-full shrink-0 items-center gap-6 pr-6 motion-reduce:animate-none"
        >
          {children}
        </div>
        <div
          data-slot="ticker-track"
          data-ticker-clone="true"
          aria-hidden="true"
          inert
          tabIndex={-1}
          style={trackStyle}
          className="pointer-events-none flex min-w-full shrink-0 items-center gap-6 pr-6 motion-reduce:hidden motion-reduce:animate-none"
        >
          {children}
        </div>
      </div>
    );
  },
);
Ticker.displayName = "Ticker";

export interface TickerItemProps extends React.HTMLAttributes<HTMLDivElement> {}

export const TickerItem = React.forwardRef<HTMLDivElement, TickerItemProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="ticker-item"
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.08em] tabular-nums text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
);
TickerItem.displayName = "TickerItem";
