"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../button";
import { CopyButton } from "../copy-button";
import { Input, type InputProps } from "../input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover";

/** Curated preset hex swatches (data array) inspired by Braun, Nothing, and Usalyt palettes. */
export const DEFAULT_COLOR_SWATCHES = [
  "#f2541b",
  "#d71921",
  "#c83e0b",
  "#d97706",
  "#1e8e3e",
  "#027a9e",
  "#2563eb",
  "#5e6ad2",
  "#121213",
  "#28282c",
  "#6e6c67",
  "#f4f3ef",
] as const;

const HEX_SHORT_PATTERN = /^#?([0-9a-fA-F]{3})$/;
const HEX_FULL_PATTERN = /^#?([0-9a-fA-F]{6})$/;

export function normalizeHexColor(input: string): string | null {
  const trimmed = input.trim();
  const fullMatch = HEX_FULL_PATTERN.exec(trimmed);
  if (fullMatch) {
    return `#${fullMatch[1].toLowerCase()}`;
  }
  const shortMatch = HEX_SHORT_PATTERN.exec(trimmed);
  if (shortMatch) {
    const [r, g, b] = shortMatch[1].toLowerCase().split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return null;
}

interface ColorPickerContextValue {
  value: string;
  setValue: (nextColor: string) => void;
  open: boolean;
  setOpen: (nextOpen: boolean) => void;
  disabled: boolean;
}

const ColorPickerContext = React.createContext<ColorPickerContextValue>({
  value: DEFAULT_COLOR_SWATCHES[0],
  setValue: () => {},
  open: false,
  setOpen: () => {},
  disabled: false,
});

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function ColorPicker({
  value,
  defaultValue = DEFAULT_COLOR_SWATCHES[0],
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
}: ColorPickerProps) {
  const [internalValue, setInternalValue] = React.useState(
    () => normalizeHexColor(defaultValue) ?? DEFAULT_COLOR_SWATCHES[0],
  );
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);

  const isControlledValue = value !== undefined;
  const isControlledOpen = open !== undefined;

  const currentValue = isControlledValue
    ? (normalizeHexColor(value) ?? value.toLowerCase())
    : internalValue;
  const currentOpen = isControlledOpen ? open : internalOpen;

  const setValue = React.useCallback(
    (nextColor: string) => {
      const normalized = normalizeHexColor(nextColor);
      if (!normalized) return;
      if (!isControlledValue) {
        setInternalValue(normalized);
      }
      onValueChange?.(normalized);
    },
    [isControlledValue, onValueChange],
  );

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlledOpen) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlledOpen, onOpenChange],
  );

  const contextValue = React.useMemo(
    () => ({
      value: currentValue,
      setValue,
      open: currentOpen,
      setOpen,
      disabled,
    }),
    [currentValue, setValue, currentOpen, setOpen, disabled],
  );

  return (
    <ColorPickerContext.Provider value={contextValue}>
      <Popover open={currentOpen} onOpenChange={setOpen}>
        {children}
      </Popover>
    </ColorPickerContext.Provider>
  );
}
ColorPicker.displayName = "ColorPicker";

export interface ColorPickerTriggerProps extends ButtonProps {}

export const ColorPickerTrigger = React.forwardRef<HTMLButtonElement, ColorPickerTriggerProps>(
  ({ className, variant = "outline", size = "md", disabled, children, ...props }, ref) => {
    const context = React.useContext(ColorPickerContext);
    const isDisabled = disabled ?? context.disabled;
    const displayHex = context.value.toUpperCase();

    return (
      <PopoverTrigger
        disabled={isDisabled}
        render={
          <Button
            ref={ref}
            data-slot="color-picker-trigger"
            variant={variant}
            size={size}
            disabled={isDisabled}
            aria-label={props["aria-label"] ?? `Selected color ${displayHex}`}
            className={cn("justify-start gap-2.5 font-mono text-xs", className)}
            {...props}
          >
            {children ?? (
              <>
                <span
                  aria-hidden="true"
                  className="size-4 shrink-0 rounded-[3px] border border-border ring-1 ring-inset ring-foreground/10"
                  style={{ backgroundColor: context.value }}
                />
                <span className="tabular-nums">{displayHex}</span>
              </>
            )}
          </Button>
        }
      />
    );
  },
);
ColorPickerTrigger.displayName = "ColorPickerTrigger";

export interface ColorPickerContentProps extends React.ComponentPropsWithoutRef<
  typeof PopoverContent
> {}

export const ColorPickerContent = React.forwardRef<HTMLDivElement, ColorPickerContentProps>(
  ({ className, align = "start", ...props }, ref) => (
    <PopoverContent
      ref={ref}
      data-slot="color-picker-content"
      align={align}
      className={cn("w-64 space-y-3 p-3.5", className)}
      {...props}
    />
  ),
);
ColorPickerContent.displayName = "ColorPickerContent";

export interface ColorPickerSwatchesProps extends React.HTMLAttributes<HTMLDivElement> {
  swatches?: readonly string[];
}

export const ColorPickerSwatches = React.forwardRef<HTMLDivElement, ColorPickerSwatchesProps>(
  (
    {
      className,
      swatches = DEFAULT_COLOR_SWATCHES,
      "aria-label": ariaLabel = "Preset colors",
      ...props
    },
    ref,
  ) => {
    const { value, setValue, disabled } = React.useContext(ColorPickerContext);

    return (
      <div
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        data-slot="color-picker-swatches"
        className={cn("grid grid-cols-6 gap-2", className)}
        {...props}
      >
        {swatches.map((swatch) => {
          const normalized = normalizeHexColor(swatch) ?? swatch.toLowerCase();
          const isSelected = normalized === value.toLowerCase();

          return (
            <button
              key={swatch}
              type="button"
              disabled={disabled}
              aria-label={`Select color ${swatch}`}
              aria-pressed={isSelected}
              onClick={() => setValue(normalized)}
              className={cn(
                "relative flex size-8 cursor-pointer items-center justify-center rounded-md border border-border transition-transform duration-150 ease-out motion-reduce:transition-none hover:scale-105 motion-reduce:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover disabled:pointer-events-none disabled:opacity-50",
                isSelected && "ring-2 ring-ring ring-offset-2 ring-offset-popover",
              )}
              style={{ backgroundColor: normalized }}
            >
              {isSelected ? (
                <span className="flex size-4 items-center justify-center rounded-full bg-background/85 text-foreground shadow-sm">
                  <Check className="size-3" aria-hidden="true" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  },
);
ColorPickerSwatches.displayName = "ColorPickerSwatches";

export interface ColorPickerInputProps extends Omit<InputProps, "value" | "onChange"> {
  showCopy?: boolean;
}

export const ColorPickerInput = React.forwardRef<HTMLInputElement, ColorPickerInputProps>(
  (
    {
      className,
      showCopy = true,
      disabled,
      onBlur,
      onKeyDown,
      "aria-label": ariaLabel = "Hex color value",
      ...props
    },
    ref,
  ) => {
    const { value, setValue, disabled: contextDisabled } = React.useContext(ColorPickerContext);
    const isDisabled = disabled ?? contextDisabled;
    const [draft, setDraft] = React.useState<{ base: string; text: string }>({
      base: value,
      text: value,
    });

    const inputText = draft.base === value ? draft.text : value;
    const normalizedDraft = normalizeHexColor(inputText);
    const isInvalid = inputText.trim().length > 0 && normalizedDraft === null;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const nextText = event.target.value;
      const validFull = HEX_FULL_PATTERN.exec(nextText.trim());
      if (validFull) {
        const normalized = `#${validFull[1].toLowerCase()}`;
        setDraft({ base: normalized, text: nextText });
        setValue(normalized);
      } else {
        setDraft({ base: value, text: nextText });
      }
    };

    const commitDraft = () => {
      const normalized = normalizeHexColor(inputText);
      if (normalized) {
        setDraft({ base: normalized, text: normalized });
        setValue(normalized);
      } else {
        setDraft({ base: value, text: value });
      }
    };

    const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
      commitDraft();
      onBlur?.(event);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        event.preventDefault();
        commitDraft();
      }
      onKeyDown?.(event);
    };

    return (
      <div data-slot="color-picker-input" className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="size-8 shrink-0 rounded-md border border-border ring-1 ring-inset ring-foreground/10"
          style={{ backgroundColor: value }}
        />
        <Input
          ref={ref}
          inputSize="sm"
          value={inputText}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          spellCheck={false}
          autoComplete="off"
          aria-label={ariaLabel}
          aria-invalid={isInvalid ? "true" : undefined}
          placeholder="#000000"
          className={cn("font-mono text-xs uppercase", className)}
          {...props}
        />
        {showCopy ? <CopyButton value={value} className="shrink-0" /> : null}
      </div>
    );
  },
);
ColorPickerInput.displayName = "ColorPickerInput";
