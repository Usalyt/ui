"use client";

import * as React from "react";
import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { cn } from "../../lib/utils";

export const ContextMenu = BaseContextMenu.Root;
export const ContextMenuPortal = BaseContextMenu.Portal;
export const ContextMenuPositioner = BaseContextMenu.Positioner;
export const ContextMenuGroup = BaseContextMenu.Group;

export const ContextMenuTrigger = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Trigger>
>(({ className, ...props }, ref) => (
  <BaseContextMenu.Trigger
    ref={ref}
    data-slot="context-menu-trigger"
    className={
      typeof className === "function"
        ? (state) => cn("cursor-context-menu", className(state))
        : cn("cursor-context-menu", className)
    }
    {...props}
  />
));
ContextMenuTrigger.displayName = "ContextMenuTrigger";

export const ContextMenuContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Popup> & {
    sideOffset?: number;
  }
>(({ className, sideOffset = 4, ...props }, ref) => (
  <ContextMenuPortal>
    <BaseContextMenu.Positioner className="z-50" sideOffset={sideOffset}>
      <BaseContextMenu.Popup
        ref={ref}
        data-slot="context-menu-content"
        className={
          typeof className === "function"
            ? (state) =>
                cn(
                  "z-50 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                  className(state),
                )
            : cn(
                "z-50 min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                className,
              )
        }
        {...props}
      />
    </BaseContextMenu.Positioner>
  </ContextMenuPortal>
));
ContextMenuContent.displayName = "ContextMenuContent";

export const ContextMenuItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Item> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <BaseContextMenu.Item
    ref={ref}
    data-slot="context-menu-item"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-3 py-2 text-xs outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground motion-reduce:transition-none",
              inset && "pl-8",
              className(state),
            )
        : cn(
            "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-3 py-2 text-xs outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground motion-reduce:transition-none",
            inset && "pl-8",
            className,
          )
    }
    {...props}
  />
));
ContextMenuItem.displayName = "ContextMenuItem";

export const ContextMenuGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.GroupLabel>
>(({ className, ...props }, ref) => (
  <BaseContextMenu.GroupLabel
    ref={ref}
    data-slot="context-menu-group-label"
    className={
      typeof className === "function"
        ? (state) => cn("px-3 py-1.5 text-xs font-medium text-muted-foreground", className(state))
        : cn("px-3 py-1.5 text-xs font-medium text-muted-foreground", className)
    }
    {...props}
  />
));
ContextMenuGroupLabel.displayName = "ContextMenuGroupLabel";

export const ContextMenuSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseContextMenu.Separator>
>(({ className, ...props }, ref) => (
  <BaseContextMenu.Separator
    ref={ref}
    data-slot="context-menu-separator"
    className={
      typeof className === "function"
        ? (state) => cn("-mx-1 my-1 h-px bg-border", className(state))
        : cn("-mx-1 my-1 h-px bg-border", className)
    }
    {...props}
  />
));
ContextMenuSeparator.displayName = "ContextMenuSeparator";

export const ContextMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn("ml-auto text-xs tracking-widest text-muted-foreground font-mono", className)}
      {...props}
    />
  );
};
ContextMenuShortcut.displayName = "ContextMenuShortcut";
