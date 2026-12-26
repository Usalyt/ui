"use client";

import * as React from "react";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { cn } from "../../lib/utils";

export const Tabs = BaseTabs.Root;

export const TabsIndicator = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Indicator>
>(({ className, ...props }, ref) => (
  <BaseTabs.Indicator
    ref={ref}
    data-slot="tabs-indicator"
    className={cn(
      "pointer-events-none absolute left-0 -bottom-px h-0.5 bg-primary w-[var(--active-tab-width)] [transform:translateX(var(--active-tab-left))] data-[orientation=vertical]:left-auto data-[orientation=vertical]:-right-px data-[orientation=vertical]:top-0 data-[orientation=vertical]:bottom-auto data-[orientation=vertical]:h-[var(--active-tab-height)] data-[orientation=vertical]:w-0.5 data-[orientation=vertical]:[transform:translateY(var(--active-tab-top))] transition-[transform,width,height] duration-(--duration-normal) ease-mechanical",
      className,
    )}
    {...props}
  />
));
TabsIndicator.displayName = "TabsIndicator";

export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof BaseTabs.List> {
  /**
   * Render the default sliding active indicator inside the list.
   * Automatically skipped when a custom `<TabsIndicator />` child is provided.
   * @default true
   */
  showIndicator?: boolean;
}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, children, showIndicator = true, ...props }, ref) => {
    const hasCustomIndicator = React.Children.toArray(children).some(
      (child) =>
        React.isValidElement(child) &&
        (child.type === TabsIndicator || child.type === BaseTabs.Indicator),
    );

    return (
      <BaseTabs.List
        ref={ref}
        data-slot="tabs-list"
        className={cn(
          // Single underline idiom: one hairline rail the triggers sit on.
          // When a visible sliding TabsIndicator is mounted, suppress the static
          // active trigger border so only the smoothly sliding bar renders.
          "relative flex flex-wrap items-center gap-1 sm:gap-2 border-b border-border [&:has([data-slot=tabs-indicator]:not([hidden]))_[data-slot=tabs-trigger]]:border-b-transparent",
          className,
        )}
        {...props}
      >
        {children}
        {showIndicator && !hasCustomIndicator && <TabsIndicator />}
      </BaseTabs.List>
    );
  },
);
TabsList.displayName = "TabsList";

export const TabsTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Tab>
>(({ className, ...props }, ref) => (
  <BaseTabs.Tab
    ref={ref}
    data-slot="tabs-trigger"
    className={cn(
      // The selected idiom is only the 2px primary underline hanging over the
      // list rail (-mb-px); no pill fill, no shadow. The trigger carries a
      // transparent 2px bottom border at rest so the rail never shifts.
      // impeccable-disable-next-line border-accent-on-rounded: state-conditional selected-tab underline indicator, not a card border
      "relative inline-flex h-9 items-center px-3.5 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 border-b-2 border-transparent data-active:text-foreground data-active:border-primary -mb-px",
      className,
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseTabs.Panel>
>(({ className, ...props }, ref) => (
  <BaseTabs.Panel
    ref={ref}
    data-slot="tabs-content"
    className={cn(
      "mt-4 ring-offset-background focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
      className,
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
