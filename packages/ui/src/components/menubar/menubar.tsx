"use client";

import * as React from "react";
import { Menubar as BaseMenubar } from "@base-ui/react/menubar";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { cn } from "../../lib/utils";

export const Menubar = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenubar>
>(({ className, ...props }, ref) => (
  <BaseMenubar
    ref={ref}
    data-slot="menubar"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "flex h-10 items-center space-x-1 rounded-lg border border-border bg-background p-1 text-foreground",
              className(state),
            )
        : cn(
            "flex h-10 items-center space-x-1 rounded-lg border border-border bg-background p-1 text-foreground",
            className,
          )
    }
    {...props}
  />
));
Menubar.displayName = "Menubar";

export const MenubarMenu = BaseMenu.Root;
export const MenubarPortal = BaseMenu.Portal;
export const MenubarGroup = BaseMenu.Group;

export const MenubarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Trigger>
>(({ className, ...props }, ref) => (
  <BaseMenu.Trigger
    ref={ref}
    data-slot="menubar-trigger"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "flex cursor-pointer select-none items-center rounded-md px-3 py-1.5 text-xs font-semibold outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground motion-reduce:transition-none",
              className(state),
            )
        : cn(
            "flex cursor-pointer select-none items-center rounded-md px-3 py-1.5 text-xs font-semibold outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  />
));
MenubarTrigger.displayName = "MenubarTrigger";

export const MenubarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Popup> & {
    align?: "start" | "center" | "end";
    sideOffset?: number;
  }
>(({ className, align = "start", sideOffset = 4, ...props }, ref) => (
  <MenubarPortal>
    <BaseMenu.Positioner className="z-50" align={align} sideOffset={sideOffset}>
      <BaseMenu.Popup
        ref={ref}
        data-slot="menubar-content"
        className={
          typeof className === "function"
            ? (state) =>
                cn(
                  "z-50 min-w-[12rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                  className(state),
                )
            : cn(
                "z-50 min-w-[12rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                className,
              )
        }
        {...props}
      />
    </BaseMenu.Positioner>
  </MenubarPortal>
));
MenubarContent.displayName = "MenubarContent";

export const MenubarItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Item> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <BaseMenu.Item
    ref={ref}
    data-slot="menubar-item"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "relative flex cursor-pointer select-none items-center rounded-md px-2.5 py-1.5 text-xs outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground motion-reduce:transition-none",
              inset && "pl-8",
              className(state),
            )
        : cn(
            "relative flex cursor-pointer select-none items-center rounded-md px-2.5 py-1.5 text-xs outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground motion-reduce:transition-none",
            inset && "pl-8",
            className,
          )
    }
    {...props}
  />
));
MenubarItem.displayName = "MenubarItem";

export const MenubarSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseMenu.Separator>
>(({ className, ...props }, ref) => (
  <BaseMenu.Separator
    ref={ref}
    data-slot="menubar-separator"
    className={
      typeof className === "function"
        ? (state) => cn("-mx-1 my-1 h-px bg-border", className(state))
        : cn("-mx-1 my-1 h-px bg-border", className)
    }
    {...props}
  />
));
MenubarSeparator.displayName = "MenubarSeparator";

export const MenubarShortcut = ({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn("ml-auto text-xs tracking-widest text-muted-foreground font-mono", className)}
      {...props}
    />
  );
};
MenubarShortcut.displayName = "MenubarShortcut";
