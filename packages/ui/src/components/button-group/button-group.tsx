"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { Separator } from "../separator";

type ButtonGroupOrientation = "horizontal" | "vertical";

const ButtonGroupContext = React.createContext<ButtonGroupOrientation>("horizontal");

export const buttonGroupVariants = cva("inline-flex w-fit items-stretch", {
  variants: {
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col",
    },
    attached: {
      true: "[&>*:focus-visible]:relative [&>*:focus-visible]:z-10",
      false: "gap-2",
    },
  },
  compoundVariants: [
    {
      orientation: "horizontal",
      attached: true,
      className:
        "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>*:not(:first-child)]:-ml-px",
    },
    {
      orientation: "vertical",
      attached: true,
      className:
        "[&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none [&>*:not(:first-child)]:-mt-px",
    },
  ],
  defaultVariants: {
    orientation: "horizontal",
    attached: true,
  },
});

export interface ButtonGroupProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof buttonGroupVariants> {
  orientation?: ButtonGroupOrientation;
  attached?: boolean;
}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ className, orientation = "horizontal", attached = true, ...props }, ref) => (
    <ButtonGroupContext.Provider value={orientation}>
      <div
        ref={ref}
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        data-attached={attached ? "true" : "false"}
        className={cn(buttonGroupVariants({ orientation, attached }), className)}
        {...props}
      />
    </ButtonGroupContext.Provider>
  ),
);
ButtonGroup.displayName = "ButtonGroup";

export interface ButtonGroupSeparatorProps extends React.ComponentPropsWithoutRef<
  typeof Separator
> {}

export const ButtonGroupSeparator = React.forwardRef<HTMLDivElement, ButtonGroupSeparatorProps>(
  ({ className, orientation, ...props }, ref) => {
    const groupOrientation = React.useContext(ButtonGroupContext);
    const resolvedOrientation =
      orientation ?? (groupOrientation === "horizontal" ? "vertical" : "horizontal");

    return (
      <Separator
        ref={ref}
        data-slot="button-group-separator"
        orientation={resolvedOrientation}
        className={cn(
          "relative z-10 self-stretch bg-border",
          resolvedOrientation === "vertical" ? "h-auto w-px" : "h-px w-auto",
          className,
        )}
        {...props}
      />
    );
  },
);
ButtonGroupSeparator.displayName = "ButtonGroupSeparator";

export interface ButtonGroupTextProps extends React.HTMLAttributes<HTMLDivElement> {}

export const ButtonGroupText = React.forwardRef<HTMLDivElement, ButtonGroupTextProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="button-group-text"
      className={cn(
        "box-border inline-flex items-center gap-2 rounded-md border border-border bg-secondary px-3 text-sm font-medium text-secondary-foreground shadow-(--shadow-inset-hairline) [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  ),
);
ButtonGroupText.displayName = "ButtonGroupText";
