"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "../../lib/utils";

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverPortal = BasePopover.Portal;
export const PopoverClose = BasePopover.Close;

export const PopoverContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BasePopover.Popup> & {
    align?: "start" | "center" | "end";
    sideOffset?: number;
  }
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPortal>
    <BasePopover.Positioner className="z-50" align={align} sideOffset={sideOffset}>
      <BasePopover.Popup
        ref={ref}
        data-slot="popover-content"
        className={cn(
          "z-50 w-72 rounded-lg border border-border bg-popover px-5 py-4 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
          className,
        )}
        {...props}
      />
    </BasePopover.Positioner>
  </PopoverPortal>
));
PopoverContent.displayName = "PopoverContent";
