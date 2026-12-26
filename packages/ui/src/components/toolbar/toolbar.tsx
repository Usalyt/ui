"use client";

import * as React from "react";
import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { cn } from "../../lib/utils";

export type ToolbarProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Root>;

export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Root
      ref={ref}
      data-slot="toolbar"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1 text-card-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
                className(state),
              )
          : cn(
              "inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1 text-card-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
              className,
            )
      }
      {...props}
    />
  ),
);
Toolbar.displayName = "Toolbar";

export type ToolbarGroupProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Group>;

export const ToolbarGroup = React.forwardRef<HTMLDivElement, ToolbarGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Group
      ref={ref}
      data-slot="toolbar-group"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex items-center gap-1 data-[orientation=vertical]:flex-col data-[disabled]:opacity-50",
                className(state),
              )
          : cn(
              "inline-flex items-center gap-1 data-[orientation=vertical]:flex-col data-[disabled]:opacity-50",
              className,
            )
      }
      {...props}
    />
  ),
);
ToolbarGroup.displayName = "ToolbarGroup";

export type ToolbarButtonProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Button>;

export const ToolbarButton = React.forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Button
      ref={ref}
      data-slot="toolbar-button"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex h-8 cursor-pointer select-none items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring data-[pressed]:bg-accent data-[pressed]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "inline-flex h-8 cursor-pointer select-none items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring data-[pressed]:bg-accent data-[pressed]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
ToolbarButton.displayName = "ToolbarButton";

export type ToolbarLinkProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Link>;

export const ToolbarLink = React.forwardRef<HTMLAnchorElement, ToolbarLinkProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Link
      ref={ref}
      data-slot="toolbar-link"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex h-8 select-none items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "inline-flex h-8 select-none items-center justify-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
ToolbarLink.displayName = "ToolbarLink";

export type ToolbarSeparatorProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Separator>;

export const ToolbarSeparator = React.forwardRef<HTMLDivElement, ToolbarSeparatorProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Separator
      ref={ref}
      data-slot="toolbar-separator"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "shrink-0 bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
                className(state),
              )
          : cn(
              "shrink-0 bg-border data-[orientation=vertical]:mx-1 data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
              className,
            )
      }
      {...props}
    />
  ),
);
ToolbarSeparator.displayName = "ToolbarSeparator";

export type ToolbarInputProps = React.ComponentPropsWithoutRef<typeof BaseToolbar.Input>;

export const ToolbarInput = React.forwardRef<HTMLInputElement, ToolbarInputProps>(
  ({ className, ...props }, ref) => (
    <BaseToolbar.Input
      ref={ref}
      data-slot="toolbar-input"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "box-border h-8 rounded-md border border-input bg-field px-2.5 text-xs text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-fog focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "box-border h-8 rounded-md border border-input bg-field px-2.5 text-xs text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-fog focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
ToolbarInput.displayName = "ToolbarInput";
