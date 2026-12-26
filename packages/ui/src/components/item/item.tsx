"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const ItemGroupContext = React.createContext(false);

export interface ItemGroupProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemGroup = React.forwardRef<HTMLDivElement, ItemGroupProps>(
  ({ className, ...props }, ref) => (
    <ItemGroupContext.Provider value={true}>
      <div
        ref={ref}
        role="list"
        data-slot="item-group"
        className={cn("group/item-group flex flex-col", className)}
        {...props}
      />
    </ItemGroupContext.Provider>
  ),
);
ItemGroup.displayName = "ItemGroup";

export const itemVariants = cva(
  "group/item box-border flex flex-wrap items-center rounded-md border text-sm text-foreground transition-colors duration-150 ease-out motion-reduce:transition-none [a&]:hover:bg-accent/60 [a&]:focus-visible:outline-none [a&]:focus-visible:ring-2 [a&]:focus-visible:ring-ring [a&]:focus-visible:ring-offset-2 [a&]:focus-visible:ring-offset-background",
  {
    variants: {
      variant: {
        default: "border-transparent bg-transparent",
        outline: "border-border bg-card shadow-(--shadow-inset-hairline)",
        muted: "border-transparent bg-muted/60",
      },
      size: {
        default: "gap-3.5 px-4 py-3.5",
        sm: "gap-2.5 px-3 py-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ItemProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof itemVariants> {
  asChild?: boolean;
}

export const Item = React.forwardRef<HTMLDivElement, ItemProps>(
  (
    { className, variant = "default", size = "default", asChild = false, role, children, ...props },
    ref,
  ) => {
    const insideGroup = React.useContext(ItemGroupContext);
    const resolvedRole = role ?? (insideGroup ? "listitem" : undefined);
    const resolvedVariant = variant ?? "default";
    const resolvedSize = size ?? "default";
    const classes = cn(itemVariants({ variant: resolvedVariant, size: resolvedSize }), className);

    if (asChild && React.isValidElement(children)) {
      const childElement = children as React.ReactElement<{
        className?: string;
        role?: React.AriaRole;
      }>;
      const shouldWrapListItem = insideGroup && role === undefined;
      const clonedProps: React.Attributes & Record<string, unknown> = {
        ...props,
        ...(childElement.props as Record<string, unknown>),
        ref,
        "data-slot": "item",
        "data-variant": resolvedVariant,
        "data-size": resolvedSize,
        className: cn(classes, childElement.props.className),
      };

      if (!shouldWrapListItem && role !== undefined) {
        clonedProps.role = role;
      }

      const clonedChild = React.cloneElement(childElement, clonedProps);

      if (shouldWrapListItem) {
        return (
          <div role="listitem" data-slot="item-wrapper">
            {clonedChild}
          </div>
        );
      }

      return clonedChild;
    }

    return (
      <div
        ref={ref}
        role={resolvedRole}
        data-slot="item"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        className={classes}
        {...props}
      >
        {children}
      </div>
    );
  },
);
Item.displayName = "Item";

export const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent text-muted-foreground",
        icon: "size-9 rounded-md border border-border bg-secondary text-foreground shadow-(--shadow-inset-hairline) [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-md border border-border [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface ItemMediaProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof itemMediaVariants> {}

export const ItemMedia = React.forwardRef<HTMLDivElement, ItemMediaProps>(
  ({ className, variant = "default", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-media"
      data-variant={variant ?? "default"}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  ),
);
ItemMedia.displayName = "ItemMedia";

export interface ItemContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemContent = React.forwardRef<HTMLDivElement, ItemContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5", className)}
      {...props}
    />
  ),
);
ItemContent.displayName = "ItemContent";

export interface ItemTitleProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemTitle = React.forwardRef<HTMLDivElement, ItemTitleProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-title"
      className={cn(
        "flex items-center gap-2 text-sm font-medium leading-snug text-foreground",
        className,
      )}
      {...props}
    />
  ),
);
ItemTitle.displayName = "ItemTitle";

export interface ItemDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

export const ItemDescription = React.forwardRef<HTMLParagraphElement, ItemDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      data-slot="item-description"
      className={cn(
        "m-0 line-clamp-2 text-xs leading-relaxed font-normal text-muted-foreground text-pretty sm:text-sm",
        className,
      )}
      {...props}
    />
  ),
);
ItemDescription.displayName = "ItemDescription";

export interface ItemActionsProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemActions = React.forwardRef<HTMLDivElement, ItemActionsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  ),
);
ItemActions.displayName = "ItemActions";

export interface ItemFooterProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemFooter = React.forwardRef<HTMLDivElement, ItemFooterProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="item-footer"
      className={cn(
        "mt-1 flex basis-full items-center justify-between gap-2 border-t border-border/60 pt-2 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
);
ItemFooter.displayName = "ItemFooter";

export interface ItemSeparatorProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ItemSeparator = React.forwardRef<HTMLDivElement, ItemSeparatorProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="none"
      data-slot="item-separator"
      className={cn("my-0 h-px w-full shrink-0 bg-border", className)}
      {...props}
    />
  ),
);
ItemSeparator.displayName = "ItemSeparator";
