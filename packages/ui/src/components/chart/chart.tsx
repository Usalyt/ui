import * as React from "react";
import { cn } from "../../lib/utils";

export interface ChartContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
}

export const ChartContainer = React.forwardRef<HTMLDivElement, ChartContainerProps>(
  ({ title = "Chart", description, className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        role="img"
        aria-label={title}
        className={cn(
          "w-full p-4 rounded-lg border border-border bg-background text-foreground space-y-3 backdrop-blur-md",
          className,
        )}
        {...props}
      >
        <div className="flex flex-col space-y-1">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        <div className="relative w-full overflow-hidden flex items-center justify-center min-h-[160px]">
          {children}
        </div>
      </div>
    );
  },
);

ChartContainer.displayName = "ChartContainer";

export interface ChartLegendProps extends React.HTMLAttributes<HTMLDivElement> {
  items: { label: string; color: string }[];
}

export const ChartLegend = React.forwardRef<HTMLDivElement, ChartLegendProps>(
  ({ items, className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex flex-wrap gap-4 pt-2 text-xs text-muted-foreground", className)}
        {...props}
      >
        {items.map((item) => (
          <div key={item.label} className="flex items-center space-x-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: item.color }}
              aria-hidden="true"
            />
            <span className="font-medium text-foreground">{item.label}</span>
          </div>
        ))}
      </div>
    );
  },
);

ChartLegend.displayName = "ChartLegend";

export interface ChartEmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  message?: string;
}

export const ChartEmptyState = React.forwardRef<HTMLDivElement, ChartEmptyStateProps>(
  ({ message = "No data available", className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col items-center justify-center p-8 text-center text-xs text-muted-foreground rounded-lg border border-dashed border-border w-full",
          className,
        )}
        {...props}
      >
        <span>{message}</span>
      </div>
    );
  },
);

ChartEmptyState.displayName = "ChartEmptyState";

export type TelemetryTone = "primary" | "success" | "warning" | "danger" | "default";

const STROKE_TONE_CLASSES: Record<TelemetryTone, string> = {
  primary: "stroke-primary",
  success: "stroke-pulse-green",
  warning: "stroke-amber-signal",
  danger: "stroke-destructive",
  default: "stroke-foreground",
};

const FILL_TONE_CLASSES: Record<TelemetryTone, string> = {
  primary: "fill-primary",
  success: "fill-pulse-green",
  warning: "fill-amber-signal",
  danger: "fill-destructive",
  default: "fill-foreground",
};

const AREA_TONE_CLASSES: Record<TelemetryTone, string> = {
  primary: "fill-primary/15",
  success: "fill-pulse-green/15",
  warning: "fill-amber-signal/15",
  danger: "fill-destructive/15",
  default: "fill-foreground/10",
};

export interface SparklineProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Ordered numeric telemetry series. */
  data: number[];
  /** Chart height in pixels. */
  height?: number;
  /** Render subtle semantic area fill beneath the stroke. */
  showArea?: boolean;
  /** Highlight the final telemetry point with a crisp dot marker. */
  showEndDot?: boolean;
  /** Accessible description for `aria-label`. */
  label?: string;
  /** Semantic accent tone. */
  tone?: TelemetryTone;
}

export const Sparkline = React.forwardRef<SVGSVGElement, SparklineProps>(
  (
    {
      data,
      height = 48,
      showArea = true,
      showEndDot = true,
      label = "Sparkline telemetry",
      tone = "primary",
      className,
      ...props
    },
    ref,
  ) => {
    const safeHeight = Math.max(24, height);
    const viewWidth = 240;
    const padX = 6;
    const padY = 6;
    const usableW = viewWidth - padX * 2;
    const usableH = safeHeight - padY * 2;

    const validData = data.filter((v) => Number.isFinite(v));

    if (validData.length === 0) {
      const midY = safeHeight / 2;
      return (
        <svg
          ref={ref}
          role="img"
          aria-label={label}
          data-slot="sparkline"
          viewBox={`0 0 ${viewWidth} ${safeHeight}`}
          style={{ height: safeHeight }}
          className={cn("block w-full overflow-visible", className)}
          {...props}
        >
          <line
            x1={padX}
            y1={midY}
            x2={viewWidth - padX}
            y2={midY}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="stroke-border"
          />
        </svg>
      );
    }

    const minVal = Math.min(...validData);
    const maxVal = Math.max(...validData);
    const range = maxVal - minVal;

    const points =
      validData.length === 1
        ? [
            { x: padX, y: padY + usableH / 2 },
            { x: viewWidth - padX, y: padY + usableH / 2 },
          ]
        : validData.map((val, idx) => {
            const x = padX + (idx / (validData.length - 1)) * usableW;
            const normalized = range === 0 ? 0.5 : (val - minVal) / range;
            const y = padY + (1 - normalized) * usableH;
            return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) };
          });

    const linePath = points.map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y}`).join(" ");
    const first = points[0];
    const last = points[points.length - 1];
    const areaPath = `${linePath} L ${last.x} ${safeHeight - padY} L ${first.x} ${safeHeight - padY} Z`;

    return (
      <svg
        ref={ref}
        role="img"
        aria-label={label}
        data-slot="sparkline"
        viewBox={`0 0 ${viewWidth} ${safeHeight}`}
        style={{ height: safeHeight }}
        className={cn("block w-full overflow-visible", className)}
        {...props}
      >
        <line
          x1={padX}
          y1={safeHeight - padY}
          x2={viewWidth - padX}
          y2={safeHeight - padY}
          strokeWidth="1"
          className="stroke-border"
        />
        {showArea ? (
          <path data-slot="sparkline-area" d={areaPath} className={AREA_TONE_CLASSES[tone]} />
        ) : null}
        <path
          data-slot="sparkline-line"
          d={linePath}
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={STROKE_TONE_CLASSES[tone]}
        />
        {showEndDot ? (
          <circle
            data-slot="sparkline-end-dot"
            cx={last.x}
            cy={last.y}
            r="3.5"
            strokeWidth="2"
            className={cn(FILL_TONE_CLASSES[tone], "stroke-card")}
          />
        ) : null}
      </svg>
    );
  },
);
Sparkline.displayName = "Sparkline";

export interface BarChartDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

export interface BarChartProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Categorical bars to display. */
  data: BarChartDatum[];
  /** SVG plotting height in pixels. */
  height?: number;
  /** Render x-axis category labels below each bar. */
  showLabels?: boolean;
  /** Render numeric value readouts above each bar. */
  showValues?: boolean;
  /** Accessible chart name. */
  label?: string;
  /** Optional explicit y-axis maximum. */
  max?: number;
}

export const BarChart = React.forwardRef<HTMLDivElement, BarChartProps>(
  (
    {
      data,
      height = 160,
      showLabels = true,
      showValues = false,
      label = "Bar chart",
      max,
      className,
      ...props
    },
    ref,
  ) => {
    const safeHeight = Math.max(80, height);
    const hasHighlight = data.some((d) => d.highlight);
    const computedMax =
      max !== undefined && Number.isFinite(max) && max > 0
        ? max
        : Math.max(...data.map((d) => (Number.isFinite(d.value) ? Math.max(0, d.value) : 0)), 1);

    const viewWidth = Math.max(240, data.length * 48);
    const topPad = showValues ? 20 : 10;
    const bottomPad = 6;
    const plotHeight = safeHeight - topPad - bottomPad;
    const slotWidth = data.length > 0 ? viewWidth / data.length : viewWidth;
    const barWidth = Math.max(12, Math.min(34, slotWidth * 0.56));

    return (
      <div
        ref={ref}
        role="img"
        aria-label={label}
        data-slot="bar-chart"
        className={cn("flex w-full flex-col gap-2", className)}
        {...props}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${viewWidth} ${safeHeight}`}
          style={{ height: safeHeight }}
          className="block w-full overflow-visible"
        >
          {/* Baseline and midpoint guide */}
          <line
            x1="0"
            y1={topPad + plotHeight / 2}
            x2={viewWidth}
            y2={topPad + plotHeight / 2}
            strokeWidth="1"
            strokeDasharray="3 3"
            className="stroke-border"
          />
          <line
            x1="0"
            y1={topPad + plotHeight}
            x2={viewWidth}
            y2={topPad + plotHeight}
            strokeWidth="1"
            className="stroke-border"
          />

          {data.map((item, idx) => {
            const safeVal = Number.isFinite(item.value) ? Math.max(0, item.value) : 0;
            const barHeight =
              safeVal <= 0
                ? 0
                : Math.min(plotHeight, Math.max(2, (safeVal / computedMax) * plotHeight));
            const x = idx * slotWidth + (slotWidth - barWidth) / 2;
            const y = topPad + plotHeight - barHeight;
            const isHighlighted = Boolean(item.highlight);

            return (
              <g key={`${item.label}-${idx}`}>
                <rect
                  data-slot="bar-chart-bar"
                  data-highlighted={isHighlighted ? "true" : "false"}
                  x={Number(x.toFixed(2))}
                  y={Number(y.toFixed(2))}
                  width={Number(barWidth.toFixed(2))}
                  height={Number(barHeight.toFixed(2))}
                  rx="3"
                  className={cn(
                    "transition-opacity duration-(--duration-fast) motion-reduce:transition-none",
                    isHighlighted
                      ? "fill-primary"
                      : hasHighlight
                        ? "fill-foreground/25"
                        : "fill-primary/85",
                  )}
                />
                {showValues ? (
                  <text
                    x={Number((x + barWidth / 2).toFixed(2))}
                    y={Number(Math.max(12, y - 6).toFixed(2))}
                    textAnchor="middle"
                    className="fill-muted-foreground font-mono text-[10px] tabular-nums"
                  >
                    {safeVal}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>

        {showLabels && data.length > 0 ? (
          <div
            data-slot="bar-chart-labels"
            className="grid w-full gap-1 text-center"
            style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}
          >
            {data.map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className={cn(
                  "truncate font-mono text-[10px] uppercase tracking-wider",
                  item.highlight ? "font-semibold text-foreground" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
);
BarChart.displayName = "BarChart";

export interface RadialGaugeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Current telemetry reading. */
  value: number;
  /** Maximum scale reading. */
  max?: number;
  /** Outer SVG diameter in pixels. */
  size?: number;
  /** Ring stroke thickness in pixels. */
  strokeWidth?: number;
  /** Primary center label (defaults to percentage). */
  label?: string;
  /** Secondary monospace caption beneath the label. */
  sublabel?: string;
  /** Semantic tone for the active arc. */
  tone?: TelemetryTone;
}

export const RadialGauge = React.forwardRef<HTMLDivElement, RadialGaugeProps>(
  (
    {
      value,
      max = 100,
      size = 128,
      strokeWidth = 10,
      label,
      sublabel,
      tone = "primary",
      "aria-label": ariaLabel,
      className,
      ...props
    },
    ref,
  ) => {
    const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
    const safeVal = Number.isFinite(value) ? Math.min(safeMax, Math.max(0, value)) : 0;
    const ratio = safeVal / safeMax;
    const percentage = Math.round(ratio * 100);

    const safeSize = Math.max(64, size);
    const safeStroke = Math.max(2, Math.min(strokeWidth, safeSize / 4));
    const radius = (safeSize - safeStroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference * (1 - ratio);

    const displayLabel = label ?? `${percentage}%`;
    const accessibleName = ariaLabel ?? (sublabel ? `${sublabel}: ${displayLabel}` : displayLabel);

    return (
      <div
        ref={ref}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeVal}
        aria-label={accessibleName}
        data-slot="radial-gauge"
        style={{ width: safeSize, height: safeSize }}
        className={cn("relative inline-flex items-center justify-center", className)}
        {...props}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          className="-rotate-90"
        >
          <circle
            data-slot="radial-gauge-track"
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            fill="none"
            strokeWidth={safeStroke}
            className="stroke-border"
          />
          <circle
            data-slot="radial-gauge-indicator"
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            fill="none"
            strokeWidth={safeStroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={cn(
              STROKE_TONE_CLASSES[tone],
              "transition-[stroke-dashoffset] duration-(--duration-normal) ease-mechanical motion-reduce:transition-none",
            )}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
          <span
            data-slot="radial-gauge-label"
            className="font-mono text-lg font-semibold leading-none tracking-tight tabular-nums text-foreground"
          >
            {displayLabel}
          </span>
          {sublabel ? (
            <span
              data-slot="radial-gauge-sublabel"
              className="mt-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
            >
              {sublabel}
            </span>
          ) : null}
        </div>
      </div>
    );
  },
);
RadialGauge.displayName = "RadialGauge";
