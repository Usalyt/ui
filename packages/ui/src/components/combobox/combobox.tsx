"use client";

import * as React from "react";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "../../lib/utils";

export const ComboboxRoot = BaseCombobox.Root;
export const ComboboxPortal = BaseCombobox.Portal;
export const ComboboxValue = BaseCombobox.Value;
export const ComboboxClear = BaseCombobox.Clear;
export const ComboboxStatus = BaseCombobox.Status;
export const ComboboxGroup = BaseCombobox.Group;
export const ComboboxItemIndicator = BaseCombobox.ItemIndicator;

export const ComboboxTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Trigger>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Trigger
    ref={ref}
    data-slot="combobox-trigger"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "flex h-9 w-full items-center justify-between rounded-md border border-input bg-field px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50",
              className(state),
            )
        : cn(
            "flex h-9 w-full items-center justify-between rounded-md border border-input bg-field px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )
    }
    {...props}
  />
));
ComboboxTrigger.displayName = "ComboboxTrigger";

export const ComboboxInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Input>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Input
    ref={ref}
    data-slot="combobox-input"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "h-9 flex-1 bg-transparent text-caption text-foreground outline-none placeholder:text-fog",
              className(state),
            )
        : cn(
            "h-9 flex-1 bg-transparent text-caption text-foreground outline-none placeholder:text-fog",
            className,
          )
    }
    {...props}
  />
));
ComboboxInput.displayName = "ComboboxInput";

export const ComboboxPositioner = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Positioner>
>(({ className, align = "start", sideOffset = 4, ...props }, ref) => (
  <BaseCombobox.Positioner
    ref={ref}
    data-slot="combobox-positioner"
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
ComboboxPositioner.displayName = "ComboboxPositioner";

export const ComboboxPopup = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Popup>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Popup
    ref={ref}
    data-slot="combobox-popup"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "z-50 w-[var(--anchor-width)] min-w-[12rem] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
              className(state),
            )
        : cn(
            "z-50 w-[var(--anchor-width)] min-w-[12rem] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-(--shadow-xl) outline-none transition-[opacity,transform,scale] duration-enter ease-out-expo data-closed:duration-exit data-starting-style:opacity-0 data-starting-style:scale-[0.985] data-ending-style:opacity-0 data-ending-style:scale-[0.99] motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  />
));
ComboboxPopup.displayName = "ComboboxPopup";

export const ComboboxList = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.List>
>(({ className, ...props }, ref) => (
  <BaseCombobox.List
    ref={ref}
    data-slot="combobox-list"
    className={
      typeof className === "function"
        ? (state) => cn("max-h-64 overflow-y-auto p-1", className(state))
        : cn("max-h-64 overflow-y-auto p-1", className)
    }
    {...props}
  />
));
ComboboxList.displayName = "ComboboxList";

export const ComboboxItem = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Item>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Item
    ref={ref}
    data-slot="combobox-item"
    className={
      typeof className === "function"
        ? (state) =>
            cn(
              "flex h-8 cursor-pointer select-none items-center gap-2 rounded-md px-2.5 text-caption text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[highlighted]:bg-accent data-[highlighted]:text-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 motion-reduce:transition-none",
              className(state),
            )
        : cn(
            "flex h-8 cursor-pointer select-none items-center gap-2 rounded-md px-2.5 text-caption text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[highlighted]:bg-accent data-[highlighted]:text-foreground data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 motion-reduce:transition-none",
            className,
          )
    }
    {...props}
  />
));
ComboboxItem.displayName = "ComboboxItem";

export const ComboboxEmpty = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Empty>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Empty
    ref={ref}
    data-slot="combobox-empty"
    className={
      typeof className === "function"
        ? (state) =>
            cn("py-6 text-center text-caption text-muted-foreground empty:p-0", className(state))
        : cn("py-6 text-center text-caption text-muted-foreground empty:p-0", className)
    }
    {...props}
  />
));
ComboboxEmpty.displayName = "ComboboxEmpty";

export const ComboboxGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.GroupLabel>
>(({ className, ...props }, ref) => (
  <BaseCombobox.GroupLabel
    ref={ref}
    data-slot="combobox-group-label"
    className={
      typeof className === "function"
        ? (state) => cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className(state))
        : cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)
    }
    {...props}
  />
));
ComboboxGroupLabel.displayName = "ComboboxGroupLabel";

export const ComboboxSeparator = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof BaseCombobox.Separator>
>(({ className, ...props }, ref) => (
  <BaseCombobox.Separator
    ref={ref}
    data-slot="combobox-separator"
    className={
      typeof className === "function"
        ? (state) => cn("-mx-1 my-1 h-px bg-border", className(state))
        : cn("-mx-1 my-1 h-px bg-border", className)
    }
    {...props}
  />
));
ComboboxSeparator.displayName = "ComboboxSeparator";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  onChange?: (value: string) => void;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Filterable single-select backed by Base UI Combobox.
 * The trigger stays the ARIA combobox; the popup input filters items and drives
 * virtual focus (`aria-activedescendant`) with full ArrowDown/ArrowUp/Home/End
 * navigation, Enter selection, and Escape dismissal restoring focus to trigger.
 */
export const Combobox = React.forwardRef<HTMLButtonElement, ComboboxProps>(
  (
    {
      options,
      value,
      onChange,
      onValueChange,
      placeholder = "Select option...",
      searchPlaceholder = "Search options...",
      emptyMessage = "No options found.",
      disabled = false,
      className,
    },
    ref,
  ) => {
    const selectedOption = React.useMemo(
      () => options.find((option) => option.value === value) ?? null,
      [options, value],
    );

    const handleValueChange = React.useCallback(
      (nextOption: ComboboxOption | null) => {
        if (!nextOption || nextOption.disabled) return;
        onChange?.(nextOption.value);
        onValueChange?.(nextOption.value);
      },
      [onChange, onValueChange],
    );

    return (
      <BaseCombobox.Root<ComboboxOption>
        items={options}
        value={selectedOption}
        onValueChange={handleValueChange}
        itemToStringLabel={(option) => option.label}
        itemToStringValue={(option) => option.value}
        isItemEqualToValue={(item, selected) => item.value === selected.value}
        disabled={disabled}
        loopFocus
      >
        <ComboboxTrigger
          ref={ref}
          disabled={disabled}
          aria-label={selectedOption ? selectedOption.label : placeholder}
          className={className}
        >
          <span className="line-clamp-1 text-left">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 text-fog" aria-hidden="true" />
        </ComboboxTrigger>

        <ComboboxPortal>
          <ComboboxPositioner align="start" sideOffset={4}>
            <ComboboxPopup>
              <div className="flex items-center gap-2 border-b border-border px-2.5">
                <Search className="h-3.5 w-3.5 shrink-0 text-fog" aria-hidden="true" />
                <ComboboxInput placeholder={searchPlaceholder} />
              </div>

              <ComboboxEmpty>{emptyMessage}</ComboboxEmpty>

              <ComboboxList aria-label={placeholder}>
                {(option: ComboboxOption) => (
                  <BaseCombobox.Item
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                    data-slot="combobox-item"
                    render={(itemProps, state) => (
                      <div
                        {...itemProps}
                        data-highlighted={state.highlighted ? "true" : undefined}
                      />
                    )}
                    className={cn(
                      "flex h-8 cursor-pointer select-none items-center gap-2 rounded-md px-2.5 text-caption text-muted-foreground transition-colors data-[highlighted]:bg-accent data-[highlighted]:text-foreground motion-reduce:transition-none",
                      option.disabled
                        ? "cursor-not-allowed opacity-50"
                        : "hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <span className="flex-1 truncate">{option.label}</span>
                    <BaseCombobox.ItemIndicator>
                      <Check className="h-3.5 w-3.5 shrink-0 text-foreground" aria-hidden="true" />
                    </BaseCombobox.ItemIndicator>
                  </BaseCombobox.Item>
                )}
              </ComboboxList>
            </ComboboxPopup>
          </ComboboxPositioner>
        </ComboboxPortal>
      </BaseCombobox.Root>
    );
  },
);

Combobox.displayName = "Combobox";
