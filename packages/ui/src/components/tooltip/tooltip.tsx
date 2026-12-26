"use client";

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "../../lib/utils";

export const TooltipProvider = BaseTooltip.Provider;
export const Tooltip = BaseTooltip.Root;
export const TooltipTrigger = BaseTooltip.Trigger;
export const TooltipPortal = BaseTooltip.Portal;

export const TooltipContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseTooltip.Popup> & {
    sideOffset?: number;
  }
>(({ className, sideOffset = 4, role = "tooltip", ...props }, ref) => (
  <TooltipPortal>
    <BaseTooltip.Positioner className="z-50" sideOffset={sideOffset}>
      <BaseTooltip.Popup
        ref={ref}
        role={role}
        data-slot="tooltip-content"
        className={cn(
          "z-50 overflow-hidden rounded-sm border border-border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
          className,
        )}
        {...props}
      />
    </BaseTooltip.Positioner>
  </TooltipPortal>
));
TooltipContent.displayName = "TooltipContent";
