"use client";

import * as React from "react";
import { PreviewCard as BasePreviewCard } from "@base-ui/react/preview-card";
import { cn } from "../../lib/utils";

export const HoverCard = BasePreviewCard.Root;
export const HoverCardPortal = BasePreviewCard.Portal;

/**
 * Hover-to-open preview card trigger backed by Base UI PreviewCard.
 */
export const HoverCardTrigger = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<typeof BasePreviewCard.Trigger>
>(({ delay = 300, closeDelay = 100, tabIndex, ...props }, ref) => (
  <BasePreviewCard.Trigger
    ref={ref as React.Ref<HTMLAnchorElement>}
    data-slot="hover-card-trigger"
    delay={delay}
    closeDelay={closeDelay}
    tabIndex={props.href || props.render ? tabIndex : (tabIndex ?? 0)}
    {...props}
  />
));
HoverCardTrigger.displayName = "HoverCardTrigger";

export const HoverCardContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BasePreviewCard.Popup> & {
    align?: "start" | "center" | "end";
    sideOffset?: number;
  }
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <HoverCardPortal>
    <BasePreviewCard.Positioner className="z-50" align={align} sideOffset={sideOffset}>
      <BasePreviewCard.Popup
        ref={ref}
        data-slot="hover-card-content"
        className={
          typeof className === "function"
            ? (state) =>
                cn(
                  "z-50 w-72 rounded-lg border border-border bg-popover px-5 py-4 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                  className(state),
                )
            : cn(
                "z-50 w-72 rounded-lg border border-border bg-popover px-5 py-4 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                className,
              )
        }
        {...props}
      />
    </BasePreviewCard.Positioner>
  </HoverCardPortal>
));
HoverCardContent.displayName = "HoverCardContent";
