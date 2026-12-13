import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export const nativeSelectVariants = cva(
  "box-border w-full appearance-none rounded-md border border-input bg-field pr-9 text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out motion-reduce:transition-none focus-visible:border-ring focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed aria-invalid:border-destructive aria-invalid:ring-destructive",
  {
    variants: {
      size: {
        sm: "h-8 pl-3 text-xs",
        md: "h-9 pl-3.5 text-sm",
        lg: "h-10 pl-4 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface NativeSelectProps
  extends
    Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size">,
    VariantProps<typeof nativeSelectVariants> {
  /** Native HTML `size` attribute (number of visible options). */
  htmlSize?: number;
  /** Marks the control as invalid and sets `aria-invalid="true"`. */
  invalid?: boolean;
  /** Optional class applied to the outer relative wrapper. */
  wrapperClassName?: string;
}

export const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    {
      className,
      wrapperClassName,
      size = "md",
      htmlSize,
      invalid,
      disabled,
      "aria-invalid": ariaInvalid,
      children,
      ...props
    },
    ref,
  ) => {
    const resolvedSize = size ?? "md";
    const isInvalid = invalid || ariaInvalid === true || ariaInvalid === "true";
    const isListbox = Boolean(props.multiple) || (htmlSize !== undefined && htmlSize > 1);

    return (
      <div
        data-slot="native-select-wrapper"
        className={cn(
          "relative inline-flex w-full items-center",
          disabled && "opacity-50",
          wrapperClassName,
        )}
      >
        <select
          ref={ref}
          data-slot="native-select"
          data-size={resolvedSize}
          size={htmlSize}
          disabled={disabled}
          aria-invalid={isInvalid ? "true" : ariaInvalid}
          className={cn(
            nativeSelectVariants({ size: resolvedSize }),
            isListbox && "h-auto py-1.5 pr-3",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        {!isListbox ? (
          <ChevronDown
            aria-hidden="true"
            data-slot="native-select-icon"
            className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          />
        ) : null}
      </div>
    );
  },
);
NativeSelect.displayName = "NativeSelect";

export interface NativeSelectOptionProps extends React.OptionHTMLAttributes<HTMLOptionElement> {}

export const NativeSelectOption = React.forwardRef<HTMLOptionElement, NativeSelectOptionProps>(
  ({ className, ...props }, ref) => (
    <option
      ref={ref}
      data-slot="native-select-option"
      className={cn("bg-popover text-popover-foreground", className)}
      {...props}
    />
  ),
);
NativeSelectOption.displayName = "NativeSelectOption";

export interface NativeSelectOptGroupProps extends React.OptgroupHTMLAttributes<HTMLOptGroupElement> {}

export const NativeSelectOptGroup = React.forwardRef<
  HTMLOptGroupElement,
  NativeSelectOptGroupProps
>(({ className, ...props }, ref) => (
  <optgroup
    ref={ref}
    data-slot="native-select-optgroup"
    className={cn("bg-popover font-medium text-popover-foreground", className)}
    {...props}
  />
));
NativeSelectOptGroup.displayName = "NativeSelectOptGroup";
