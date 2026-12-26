"use client";

import * as React from "react";
import { Autocomplete as BaseAutocomplete } from "@base-ui/react/autocomplete";
import { ChevronDown, X } from "lucide-react";
import { cn } from "../../lib/utils";

export const Autocomplete = BaseAutocomplete.Root;
export const AutocompletePortal = BaseAutocomplete.Portal;

export type AutocompleteInputProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Input>;

export const AutocompleteInput = React.forwardRef<HTMLInputElement, AutocompleteInputProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Input
      ref={ref}
      data-slot="autocomplete-input"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "box-border flex h-9 w-full rounded-md border border-input bg-field px-3.5 py-2 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-fog focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "box-border flex h-9 w-full rounded-md border border-input bg-field px-3.5 py-2 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-fog focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
AutocompleteInput.displayName = "AutocompleteInput";

export type AutocompleteTriggerProps = React.ComponentPropsWithoutRef<
  typeof BaseAutocomplete.Trigger
>;

export const AutocompleteTrigger = React.forwardRef<HTMLButtonElement, AutocompleteTriggerProps>(
  ({ className, children, ...props }, ref) => (
    <BaseAutocomplete.Trigger
      ref={ref}
      data-slot="autocomplete-trigger"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
      aria-label={
        children || props["aria-labelledby"]
          ? props["aria-label"]
          : (props["aria-label"] ?? "Toggle suggestions")
      }
    >
      {children ?? <ChevronDown className="h-4 w-4" aria-hidden="true" />}
    </BaseAutocomplete.Trigger>
  ),
);
AutocompleteTrigger.displayName = "AutocompleteTrigger";

export type AutocompleteClearProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Clear>;

export const AutocompleteClear = React.forwardRef<HTMLButtonElement, AutocompleteClearProps>(
  ({ className, children, ...props }, ref) => (
    <BaseAutocomplete.Clear
      ref={ref}
      data-slot="autocomplete-clear"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
      aria-label={
        children || props["aria-labelledby"]
          ? props["aria-label"]
          : (props["aria-label"] ?? "Clear input")
      }
    >
      {children ?? <X className="h-3.5 w-3.5" aria-hidden="true" />}
    </BaseAutocomplete.Clear>
  ),
);
AutocompleteClear.displayName = "AutocompleteClear";

export type AutocompletePositionerProps = React.ComponentPropsWithoutRef<
  typeof BaseAutocomplete.Positioner
>;

export const AutocompletePositioner = React.forwardRef<HTMLDivElement, AutocompletePositionerProps>(
  ({ className, sideOffset = 4, ...props }, ref) => (
    <BaseAutocomplete.Positioner
      ref={ref}
      data-slot="autocomplete-positioner"
      sideOffset={sideOffset}
      className={
        typeof className === "function"
          ? (state) => cn("z-50 outline-none", className(state))
          : cn("z-50 outline-none", className)
      }
      {...props}
    />
  ),
);
AutocompletePositioner.displayName = "AutocompletePositioner";

export type AutocompletePopupProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Popup>;

export const AutocompletePopup = React.forwardRef<HTMLDivElement, AutocompletePopupProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Popup
      ref={ref}
      data-slot="autocomplete-popup"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "z-50 w-[var(--anchor-width)] min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "z-50 w-[var(--anchor-width)] min-w-[8rem] overflow-hidden rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
AutocompletePopup.displayName = "AutocompletePopup";

export type AutocompleteListProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.List>;

export const AutocompleteList = React.forwardRef<HTMLDivElement, AutocompleteListProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.List
      ref={ref}
      data-slot="autocomplete-list"
      className={
        typeof className === "function"
          ? (state) => cn("max-h-64 overflow-y-auto p-1", className(state))
          : cn("max-h-64 overflow-y-auto p-1", className)
      }
      {...props}
    />
  ),
);
AutocompleteList.displayName = "AutocompleteList";

export type AutocompleteItemProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Item>;

export const AutocompleteItem = React.forwardRef<HTMLDivElement, AutocompleteItemProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Item
      ref={ref}
      data-slot="autocomplete-item"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-1.5 text-caption text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground data-[highlighted]:bg-accent data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2.5 py-1.5 text-caption text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground data-[highlighted]:bg-accent data-[highlighted]:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
AutocompleteItem.displayName = "AutocompleteItem";

export type AutocompleteEmptyProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Empty>;

export const AutocompleteEmpty = React.forwardRef<HTMLDivElement, AutocompleteEmptyProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Empty
      ref={ref}
      data-slot="autocomplete-empty"
      className={
        typeof className === "function"
          ? (state) =>
              cn("py-6 text-center text-caption text-muted-foreground empty:p-0", className(state))
          : cn("py-6 text-center text-caption text-muted-foreground empty:p-0", className)
      }
      {...props}
    />
  ),
);
AutocompleteEmpty.displayName = "AutocompleteEmpty";

export type AutocompleteGroupProps = React.ComponentPropsWithoutRef<typeof BaseAutocomplete.Group>;

export const AutocompleteGroup = React.forwardRef<HTMLDivElement, AutocompleteGroupProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Group
      ref={ref}
      data-slot="autocomplete-group"
      className={
        typeof className === "function"
          ? (state) => cn("overflow-hidden py-1", className(state))
          : cn("overflow-hidden py-1", className)
      }
      {...props}
    />
  ),
);
AutocompleteGroup.displayName = "AutocompleteGroup";

export type AutocompleteGroupLabelProps = React.ComponentPropsWithoutRef<
  typeof BaseAutocomplete.GroupLabel
>;

export const AutocompleteGroupLabel = React.forwardRef<HTMLDivElement, AutocompleteGroupLabelProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.GroupLabel
      ref={ref}
      data-slot="autocomplete-group-label"
      className={
        typeof className === "function"
          ? (state) =>
              cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className(state))
          : cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)
      }
      {...props}
    />
  ),
);
AutocompleteGroupLabel.displayName = "AutocompleteGroupLabel";

export type AutocompleteSeparatorProps = React.ComponentPropsWithoutRef<
  typeof BaseAutocomplete.Separator
>;

export const AutocompleteSeparator = React.forwardRef<HTMLDivElement, AutocompleteSeparatorProps>(
  ({ className, ...props }, ref) => (
    <BaseAutocomplete.Separator
      ref={ref}
      data-slot="autocomplete-separator"
      className={
        typeof className === "function"
          ? (state) => cn("-mx-1 my-1 h-px bg-border", className(state))
          : cn("-mx-1 my-1 h-px bg-border", className)
      }
      {...props}
    />
  ),
);
AutocompleteSeparator.displayName = "AutocompleteSeparator";
