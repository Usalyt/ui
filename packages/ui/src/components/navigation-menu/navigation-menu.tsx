"use client";

import * as React from "react";
import { NavigationMenu as BaseNavigationMenu } from "@base-ui/react/navigation-menu";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

const NavigationMenuPortal = BaseNavigationMenu.Portal;

const NavigationMenuPositioner = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Positioner>
>(({ className, align = "start", sideOffset = 4, ...props }, ref) => (
  <BaseNavigationMenu.Positioner
    ref={ref}
    data-slot="navigation-menu-positioner"
    align={align}
    sideOffset={sideOffset}
    className={
      typeof className === "function"
        ? (state) => cn("z-50 outline-none", className(state))
        : cn("z-50 outline-none", className)
    }
    {...props}
  />
));
NavigationMenuPositioner.displayName = "NavigationMenuPositioner";

const NavigationMenuPopup = React.forwardRef<
  HTMLElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Popup>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Popup
    ref={ref}
    data-slot="navigation-menu-popup"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "z-50 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
              className(state),
            )
        : cn(
            "z-50 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  />
));
NavigationMenuPopup.displayName = "NavigationMenuPopup";

const NavigationMenuViewport = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Viewport>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Viewport
    ref={ref}
    data-slot="navigation-menu-viewport"
    className={
      typeof className === "function"
        ? (state) => cn("relative h-full w-full overflow-hidden", className(state))
        : cn("relative h-full w-full overflow-hidden", className)
    }
    {...props}
  />
));
NavigationMenuViewport.displayName = "NavigationMenuViewport";

export interface NavigationMenuProps extends React.ComponentPropsWithoutRef<
  typeof BaseNavigationMenu.Root
> {
  viewport?: boolean;
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

const NavigationMenu = React.forwardRef<HTMLElement, NavigationMenuProps>(
  (
    {
      className,
      children,
      "aria-label": ariaLabel = "Main Navigation",
      viewport = true,
      align = "start",
      sideOffset = 4,
      ...props
    },
    ref,
  ) => (
    <BaseNavigationMenu.Root
      ref={ref}
      data-slot="navigation-menu"
      aria-label={ariaLabel}
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "relative z-10 flex max-w-max flex-1 items-center justify-center",
                className(state),
              )
          : cn("relative z-10 flex max-w-max flex-1 items-center justify-center", className)
      }
      {...props}
    >
      {children}
      {viewport && (
        <NavigationMenuPortal>
          <NavigationMenuPositioner align={align} sideOffset={sideOffset}>
            <NavigationMenuPopup>
              <NavigationMenuViewport />
            </NavigationMenuPopup>
          </NavigationMenuPositioner>
        </NavigationMenuPortal>
      )}
    </BaseNavigationMenu.Root>
  ),
);
NavigationMenu.displayName = "NavigationMenu";

const NavigationMenuList = React.forwardRef<
  HTMLUListElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.List>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.List
    ref={ref}
    data-slot="navigation-menu-list"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "group flex flex-1 list-none items-center justify-center space-x-1",
              className(state),
            )
        : cn("group flex flex-1 list-none items-center justify-center space-x-1", className)
    }
    {...props}
  />
));
NavigationMenuList.displayName = "NavigationMenuList";

const NavigationMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Item>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Item
    ref={ref}
    data-slot="navigation-menu-item"
    className={
      typeof className === "function"
        ? (state) => cn("relative", className(state))
        : cn("relative", className)
    }
    {...props}
  />
));
NavigationMenuItem.displayName = "NavigationMenuItem";

const NavigationMenuTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Trigger>
>(({ className, children, ...props }, ref) => (
  <BaseNavigationMenu.Trigger
    ref={ref}
    data-slot="navigation-menu-trigger"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              // impeccable-disable-next-line border-accent-on-rounded: state-conditional open-state underline indicator on a rounded trigger, not a card border
              "group inline-flex h-9 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-xs font-semibold tracking-tight-linear text-muted-foreground transition-colors hover:text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-popup-open:text-foreground data-popup-open:border-b-2 data-popup-open:border-primary motion-reduce:transition-none",
              className(state),
            )
        : cn(
            // impeccable-disable-next-line border-accent-on-rounded: state-conditional open-state underline indicator on a rounded trigger, not a card border
            "group inline-flex h-9 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-xs font-semibold tracking-tight-linear text-muted-foreground transition-colors hover:text-foreground hover:bg-accent focus-visible:bg-accent focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 data-popup-open:text-foreground data-popup-open:border-b-2 data-popup-open:border-primary motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  >
    {children}
    <ChevronDown
      className="relative top-[1px] ml-1 h-3 w-3 transition-transform duration-200 group-data-popup-open:rotate-180 motion-reduce:transition-none"
      aria-hidden="true"
    />
  </BaseNavigationMenu.Trigger>
));
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

export interface NavigationMenuContentProps extends React.ComponentPropsWithoutRef<
  typeof BaseNavigationMenu.Content
> {
  align?: "start" | "center" | "end";
  sideOffset?: number;
}

const NavigationMenuContent = React.forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  ({ className, align: _align, sideOffset: _sideOffset, ...props }, ref) => (
    <BaseNavigationMenu.Content
      ref={ref}
      data-slot="navigation-menu-content"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "w-[400px] max-w-[var(--available-width,calc(100vw_-_2rem))] p-4 text-popover-foreground outline-none transition-opacity duration-enter ease-out-expo data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "w-[400px] max-w-[var(--available-width,calc(100vw_-_2rem))] p-4 text-popover-foreground outline-none transition-opacity duration-enter ease-out-expo data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
NavigationMenuContent.displayName = "NavigationMenuContent";

const NavigationMenuLink = React.forwardRef<
  HTMLAnchorElement,
  React.ComponentPropsWithoutRef<typeof BaseNavigationMenu.Link>
>(({ className, ...props }, ref) => (
  <BaseNavigationMenu.Link
    ref={ref}
    data-slot="navigation-menu-link"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground text-xs font-medium text-foreground motion-reduce:transition-none",
              className(state),
            )
        : cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground text-xs font-medium text-foreground motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  />
));
NavigationMenuLink.displayName = "NavigationMenuLink";

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuPortal,
  NavigationMenuPositioner,
  NavigationMenuPopup,
  NavigationMenuViewport,
};
