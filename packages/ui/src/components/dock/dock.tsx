"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { MOTION_EASING_VAR, clamp, usePrefersReducedMotion } from "../../lib/motion-utils";
import { cn } from "../../lib/utils";

export type DockOrientation = "horizontal" | "vertical";

interface DockContextValue {
  orientation: DockOrientation;
  prefersReducedMotion: boolean;
  registerItem: (el: HTMLButtonElement) => () => void;
}

const DockContext = React.createContext<DockContextValue | null>(null);

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export const dockVariants = cva(
  "inline-flex items-center rounded-full border backdrop-blur-md select-none",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-raised/90 text-foreground shadow-md",
        floating: "border-hairline-strong bg-popover/95 text-popover-foreground shadow-xl",
        minimal: "border-border/70 bg-surface-inset/85 text-foreground shadow-sm",
      },
      orientation: {
        horizontal: "flex-row gap-1.5 px-2.5 py-1.5",
        vertical: "flex-col gap-1.5 px-1.5 py-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      orientation: "horizontal",
    },
  },
);

export interface DockProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof dockVariants> {
  /** Axis layout of the dock rail. Defaults to `"horizontal"`. */
  orientation?: DockOrientation;
  /** Maximum scale factor applied to the item directly under the pointer. Defaults to `1.35`. */
  magnification?: number;
  /** Pointer influence radius in pixels for proximity magnification. Defaults to `120`. */
  distance?: number;
}

export const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  (
    {
      variant = "default",
      orientation = "horizontal",
      magnification = 1.35,
      distance = 120,
      className,
      tabIndex = -1,
      "aria-label": ariaLabel = "Dock navigation",
      onPointerMove,
      onPointerLeave,
      onPointerCancel,
      onKeyDown,
      children,
      ...props
    },
    ref,
  ) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const itemsRef = React.useRef<Set<HTMLButtonElement>>(new Set());

    const setMergedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    const registerItem = React.useCallback((el: HTMLButtonElement) => {
      itemsRef.current.add(el);
      return () => {
        itemsRef.current.delete(el);
      };
    }, []);

    const resetScales = React.useCallback(() => {
      itemsRef.current.forEach((el) => {
        el.style.setProperty("--dock-scale", "1");
      });
    }, []);

    React.useEffect(() => {
      if (prefersReducedMotion) {
        resetScales();
      }
    }, [prefersReducedMotion, resetScales]);

    const handlePointerMove = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        onPointerMove?.(event);

        if (prefersReducedMotion || event.pointerType === "touch") {
          return;
        }

        const maxScale = Math.max(1, magnification);
        const radius = Math.max(1, distance);
        const pointer = orientation === "horizontal" ? event.clientX : event.clientY;

        // Pass 1: Read geometry before mutating styles to avoid forced layout thrashing.
        const updates: Array<{ el: HTMLButtonElement; scale: string }> = [];
        itemsRef.current.forEach((el) => {
          const rect = el.getBoundingClientRect();
          const center =
            orientation === "horizontal" ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
          const delta = Math.abs(pointer - center);

          if (delta >= radius) {
            updates.push({ el, scale: "1" });
            return;
          }

          const normalized = clamp(delta / radius, 0, 1);
          const proximity = Math.cos((normalized * Math.PI) / 2);
          const scale = 1 + (maxScale - 1) * proximity;
          updates.push({ el, scale: scale.toFixed(3) });
        });

        // Pass 2: Write CSS custom properties in a single batch.
        for (const { el, scale } of updates) {
          el.style.setProperty("--dock-scale", scale);
        }
      },
      [onPointerMove, prefersReducedMotion, magnification, distance, orientation],
    );

    const handlePointerLeave = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        resetScales();
        onPointerLeave?.(event);
      },
      [resetScales, onPointerLeave],
    );

    const handlePointerCancel = React.useCallback(
      (event: React.PointerEvent<HTMLDivElement>) => {
        resetScales();
        onPointerCancel?.(event);
      },
      [resetScales, onPointerCancel],
    );

    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) {
          return;
        }

        const container = containerRef.current;
        if (!container) {
          return;
        }

        const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
        const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";

        if (
          event.key !== nextKey &&
          event.key !== prevKey &&
          event.key !== "Home" &&
          event.key !== "End"
        ) {
          return;
        }

        const focusable = Array.from(
          container.querySelectorAll<HTMLButtonElement>(
            'button[data-slot="dock-item"]:not(:disabled)',
          ),
        );
        if (focusable.length === 0) {
          return;
        }

        const currentIndex = focusable.indexOf(document.activeElement as HTMLButtonElement);
        let targetIndex = 0;

        if (event.key === "Home") {
          targetIndex = 0;
        } else if (event.key === "End") {
          targetIndex = focusable.length - 1;
        } else if (event.key === nextKey) {
          targetIndex = currentIndex >= 0 ? (currentIndex + 1) % focusable.length : 0;
        } else if (event.key === prevKey) {
          targetIndex =
            currentIndex >= 0
              ? (currentIndex - 1 + focusable.length) % focusable.length
              : focusable.length - 1;
        }

        event.preventDefault();
        focusable[targetIndex]?.focus();
      },
      [onKeyDown, orientation],
    );

    const contextValue = React.useMemo<DockContextValue>(
      () => ({
        orientation,
        prefersReducedMotion,
        registerItem,
      }),
      [orientation, prefersReducedMotion, registerItem],
    );

    return (
      <DockContext.Provider value={contextValue}>
        <div
          ref={setMergedRef}
          role="toolbar"
          tabIndex={tabIndex}
          aria-label={ariaLabel}
          aria-orientation={orientation}
          data-slot="dock"
          data-orientation={orientation}
          data-reduced-motion={prefersReducedMotion ? "true" : undefined}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerCancel={handlePointerCancel}
          onKeyDown={handleKeyDown}
          className={cn(dockVariants({ variant, orientation }), className)}
          {...props}
        >
          {children}
        </div>
      </DockContext.Provider>
    );
  },
);
Dock.displayName = "Dock";

export const dockItemVariants = cva(
  "group relative inline-flex shrink-0 items-center justify-center rounded-full border border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 data-[active=true]:bg-accent data-[active=true]:text-foreground",
  {
    variants: {
      size: {
        sm: "h-8 w-8",
        md: "h-10 w-10",
        lg: "h-12 w-12",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

type DockItemStyle = React.CSSProperties & {
  "--dock-scale"?: string;
};

export interface DockItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof dockItemVariants> {
  /** Accessible label for the dock item (also shown in the hover/focus tooltip when `showTooltip` is enabled). */
  label?: string;
  /** Marks the dock item as currently active with a Braun Signal indicator dot. */
  active?: boolean;
  /** Shows a subtle floating label pill on hover or keyboard focus when `label` is provided. Defaults to `false`. */
  showTooltip?: boolean;
}

export const DockItem = React.forwardRef<HTMLButtonElement, DockItemProps>(
  (
    {
      label,
      active,
      size = "md",
      showTooltip = false,
      className,
      style,
      type = "button",
      "aria-label": ariaLabel,
      "aria-pressed": ariaPressed,
      children,
      ...props
    },
    ref,
  ) => {
    const context = React.useContext(DockContext);
    const localPrefersReduced = usePrefersReducedMotion();
    const prefersReducedMotion = context?.prefersReducedMotion ?? localPrefersReduced;
    const orientation = context?.orientation ?? "horizontal";
    const buttonRef = React.useRef<HTMLButtonElement | null>(null);

    const setMergedRef = React.useCallback(
      (node: HTMLButtonElement | null) => {
        buttonRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    React.useEffect(() => {
      const node = buttonRef.current;
      if (!node || !context) {
        return;
      }
      return context.registerItem(node);
    }, [context]);

    const itemStyle: DockItemStyle = {
      "--dock-scale": "1",
      transform: "scale(var(--dock-scale, 1))",
      transitionProperty: prefersReducedMotion ? "none" : "transform, background-color, color",
      transitionDuration: prefersReducedMotion ? "0ms" : "150ms",
      transitionTimingFunction: MOTION_EASING_VAR.outExpo,
      ...style,
    };

    return (
      <button
        ref={setMergedRef}
        type={type}
        data-slot="dock-item"
        data-active={active ? "true" : undefined}
        aria-label={ariaLabel ?? label}
        aria-pressed={ariaPressed ?? (active !== undefined ? active : undefined)}
        className={cn(
          dockItemVariants({ size }),
          orientation === "horizontal" ? "origin-bottom" : "origin-left",
          "motion-reduce:transition-none motion-reduce:transform-none",
          className,
        )}
        style={itemStyle}
        {...props}
      >
        {children}
        {active ? (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute rounded-full bg-primary",
              orientation === "horizontal"
                ? "-bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2"
                : "-left-0.5 top-1/2 h-1 w-1 -translate-y-1/2",
            )}
          />
        ) : null}
        {showTooltip && label ? (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute whitespace-nowrap rounded-sm border border-border bg-popover px-2 py-0.5 text-micro font-medium text-popover-foreground opacity-0 shadow-sm transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none",
              orientation === "horizontal"
                ? "-top-8 left-1/2 -translate-x-1/2"
                : "left-full top-1/2 ml-2 -translate-y-1/2",
            )}
          >
            {label}
          </span>
        ) : null}
      </button>
    );
  },
);
DockItem.displayName = "DockItem";

export interface DockSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Override separator axis; defaults to perpendicular to parent `Dock` orientation. */
  orientation?: DockOrientation;
}

export const DockSeparator = React.forwardRef<HTMLDivElement, DockSeparatorProps>(
  ({ orientation, className, ...props }, ref) => {
    const context = React.useContext(DockContext);
    const resolvedOrientation: DockOrientation =
      orientation ?? (context?.orientation === "vertical" ? "horizontal" : "vertical");

    return (
      <div
        ref={ref}
        role="separator"
        aria-orientation={resolvedOrientation}
        data-slot="dock-separator"
        className={cn(
          "shrink-0 bg-border",
          resolvedOrientation === "vertical" ? "mx-1 h-6 w-px" : "my-1 h-px w-6",
          className,
        )}
        {...props}
      />
    );
  },
);
DockSeparator.displayName = "DockSeparator";
