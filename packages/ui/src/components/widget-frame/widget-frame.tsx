import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export const widgetFrameVariants = cva(
  "@container group/widget-frame relative box-border flex flex-col overflow-hidden rounded-2xl transition-[border-color,background-color,box-shadow] duration-(--duration-fast) ease-mechanical motion-reduce:transition-none",
  {
    variants: {
      size: {
        "1x1": "aspect-square min-h-[168px]",
        "2x1": "aspect-[2/1] min-h-[168px]",
        "2x2": "aspect-square min-h-[348px]",
        auto: "min-h-0",
      },
      surface: {
        default: "bg-card text-card-foreground shadow-(--shadow-inset-hairline)",
        inverted: "bg-foreground text-background",
        matrix: "bg-card bg-graphite-dots text-card-foreground shadow-(--shadow-inset-hairline)",
      },
      border: {
        hairline: "border border-border data-[surface=inverted]:border-foreground",
        stark: "border-2 border-foreground/85 data-[surface=inverted]:border-background/40",
      },
    },
    defaultVariants: {
      size: "auto",
      surface: "default",
      border: "hairline",
    },
  },
);

export interface WidgetFrameProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof widgetFrameVariants> {
  /** Optional status node anchored in the top-right corner of the widget frame. */
  cornerStatus?: React.ReactNode;
}

export const WidgetFrame = React.forwardRef<HTMLDivElement, WidgetFrameProps>(
  (
    {
      className,
      size = "auto",
      surface = "default",
      border = "hairline",
      cornerStatus,
      children,
      ...props
    },
    ref,
  ) => {
    const resolvedSize = size ?? "auto";
    const resolvedSurface = surface ?? "default";
    const resolvedBorder = border ?? "hairline";

    return (
      <div
        ref={ref}
        data-slot="widget-frame"
        data-size={resolvedSize}
        data-surface={resolvedSurface}
        data-border={resolvedBorder}
        className={cn(
          widgetFrameVariants({
            size: resolvedSize,
            surface: resolvedSurface,
            border: resolvedBorder,
          }),
          className,
        )}
        {...props}
      >
        {cornerStatus ? (
          <div
            data-slot="widget-frame-corner-status"
            className="absolute right-4 top-4 z-10 flex items-center gap-1.5"
          >
            {cornerStatus}
          </div>
        ) : null}
        {children}
      </div>
    );
  },
);
WidgetFrame.displayName = "WidgetFrame";

export interface WidgetFrameHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional status slot rendered at the trailing edge of the header. */
  status?: React.ReactNode;
}

export const WidgetFrameHeader = React.forwardRef<HTMLDivElement, WidgetFrameHeaderProps>(
  ({ className, status, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="widget-frame-header"
      className={cn(
        "flex items-start justify-between gap-3 px-5 pt-4 pb-2 @xs:px-5 @sm:pt-5",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>
      {status ? (
        <div data-slot="widget-frame-status" className="flex shrink-0 items-center gap-1.5">
          {status}
        </div>
      ) : null}
    </div>
  ),
);
WidgetFrameHeader.displayName = "WidgetFrameHeader";

export interface WidgetFrameTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Opt-in dot-matrix display font treatment (`--font-display-dot`). */
  dotMatrix?: boolean;
}

export const WidgetFrameTitle = React.forwardRef<HTMLHeadingElement, WidgetFrameTitleProps>(
  ({ className, dotMatrix = false, ...props }, ref) => (
    <h3
      ref={ref}
      data-slot="widget-frame-title"
      data-dot-matrix={dotMatrix ? "true" : undefined}
      className={cn(
        "m-0 truncate text-xs font-semibold uppercase tracking-[0.12em] text-foreground group-data-[surface=inverted]/widget-frame:text-background",
        dotMatrix && "font-[family-name:var(--font-display-dot,inherit)] text-sm tracking-[0.14em]",
        className,
      )}
      {...props}
    />
  ),
);
WidgetFrameTitle.displayName = "WidgetFrameTitle";

export interface WidgetFrameMetaProps extends React.HTMLAttributes<HTMLSpanElement> {}

export const WidgetFrameMeta = React.forwardRef<HTMLSpanElement, WidgetFrameMetaProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="widget-frame-meta"
      className={cn(
        "font-mono text-[11px] leading-tight tabular-nums text-muted-foreground group-data-[surface=inverted]/widget-frame:text-background/70",
        className,
      )}
      {...props}
    />
  ),
);
WidgetFrameMeta.displayName = "WidgetFrameMeta";

export interface WidgetFrameContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const WidgetFrameContent = React.forwardRef<HTMLDivElement, WidgetFrameContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="widget-frame-content"
      className={cn("flex min-h-0 flex-1 flex-col justify-center px-5 py-3", className)}
      {...props}
    />
  ),
);
WidgetFrameContent.displayName = "WidgetFrameContent";

export interface WidgetFrameFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const WidgetFrameFooter = React.forwardRef<HTMLDivElement, WidgetFrameFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="widget-frame-footer"
      className={cn(
        "flex items-center justify-between gap-2 border-t border-border/60 px-5 py-3 font-mono text-[11px] tabular-nums text-muted-foreground group-data-[surface=inverted]/widget-frame:border-background/20 group-data-[surface=inverted]/widget-frame:text-background/75",
        className,
      )}
      {...props}
    />
  ),
);
WidgetFrameFooter.displayName = "WidgetFrameFooter";
