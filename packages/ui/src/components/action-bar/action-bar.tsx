"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../button";
import { Separator } from "../separator";

interface ActionBarContextValue {
  close: () => void;
}

const ActionBarContext = React.createContext<ActionBarContextValue>({
  close: () => {},
});

export const actionBarVariants = cva(
  "box-border z-50 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-border bg-popover px-3 py-1.5 text-popover-foreground shadow-(--shadow-xl) animate-overlay-in motion-reduce:animate-none",
  {
    variants: {
      floating: {
        true: "fixed left-1/2 -translate-x-1/2",
        false: "relative",
      },
      position: {
        bottom: "",
        top: "",
      },
    },
    compoundVariants: [
      {
        floating: true,
        position: "bottom",
        className: "bottom-6",
      },
      {
        floating: true,
        position: "top",
        className: "top-6",
      },
    ],
    defaultVariants: {
      floating: true,
      position: "bottom",
    },
  },
);

export interface ActionBarProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof actionBarVariants> {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnEscape?: boolean;
}

export const ActionBar = React.forwardRef<HTMLDivElement, ActionBarProps>(
  (
    {
      className,
      open = true,
      onOpenChange,
      closeOnEscape = true,
      floating = true,
      position = "bottom",
      "aria-label": ariaLabel = "Bulk actions",
      children,
      ...props
    },
    ref,
  ) => {
    const close = React.useCallback(() => {
      onOpenChange?.(false);
    }, [onOpenChange]);

    React.useEffect(() => {
      if (!open || !closeOnEscape) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.defaultPrevented) return;
        if (event.key === "Escape") {
          onOpenChange?.(false);
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, closeOnEscape, onOpenChange]);

    const contextValue = React.useMemo(() => ({ close }), [close]);

    if (!open) {
      return null;
    }

    return (
      <ActionBarContext.Provider value={contextValue}>
        <div
          ref={ref}
          role="toolbar"
          aria-label={ariaLabel}
          aria-orientation="horizontal"
          data-slot="action-bar"
          data-state="open"
          className={cn(actionBarVariants({ floating, position }), className)}
          {...props}
        >
          {children}
        </div>
      </ActionBarContext.Provider>
    );
  },
);
ActionBar.displayName = "ActionBar";

export interface ActionBarSelectionProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number;
}

export const ActionBarSelection = React.forwardRef<HTMLDivElement, ActionBarSelectionProps>(
  ({ className, count, children, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="action-bar-selection"
      className={cn(
        "inline-flex items-center gap-1.5 pl-1.5 pr-1 text-xs font-medium tabular-nums text-foreground",
        className,
      )}
      {...props}
    >
      {children ?? (count !== undefined ? `${count} selected` : null)}
    </div>
  ),
);
ActionBarSelection.displayName = "ActionBarSelection";

export interface ActionBarSeparatorProps extends React.ComponentPropsWithoutRef<typeof Separator> {}

export const ActionBarSeparator = React.forwardRef<HTMLDivElement, ActionBarSeparatorProps>(
  ({ className, orientation = "vertical", ...props }, ref) => (
    <Separator
      ref={ref}
      data-slot="action-bar-separator"
      orientation={orientation}
      className={cn(orientation === "vertical" ? "h-5 w-px" : "h-px w-full", className)}
      {...props}
    />
  ),
);
ActionBarSeparator.displayName = "ActionBarSeparator";

export interface ActionBarActionsProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ActionBarActions = React.forwardRef<HTMLDivElement, ActionBarActionsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="action-bar-actions"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  ),
);
ActionBarActions.displayName = "ActionBarActions";

export interface ActionBarCloseProps extends ButtonProps {}

export const ActionBarClose = React.forwardRef<HTMLButtonElement, ActionBarCloseProps>(
  (
    {
      className,
      variant = "ghost",
      size = "icon",
      onClick,
      "aria-label": ariaLabel = "Clear selection",
      children,
      ...props
    },
    ref,
  ) => {
    const { close } = React.useContext(ActionBarContext);

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) {
        close();
      }
    };

    return (
      <Button
        ref={ref}
        data-slot="action-bar-close"
        variant={variant}
        size={size}
        aria-label={ariaLabel}
        onClick={handleClick}
        className={cn("size-7 rounded-full", className)}
        {...props}
      >
        {children ?? <X className="size-3.5" aria-hidden="true" />}
      </Button>
    );
  },
);
ActionBarClose.displayName = "ActionBarClose";
