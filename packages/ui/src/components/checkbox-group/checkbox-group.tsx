"use client";

import * as React from "react";
import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { cn } from "../../lib/utils";

export interface CheckboxGroupProps extends React.ComponentPropsWithoutRef<
  typeof BaseCheckboxGroup
> {
  orientation?: "vertical" | "horizontal";
}

export const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(
  ({ className, orientation = "vertical", ...props }, ref) => {
    const orientationClasses =
      orientation === "horizontal" ? "flex-row flex-wrap items-center gap-4" : "flex-col gap-2.5";

    return (
      <BaseCheckboxGroup
        ref={ref}
        data-slot="checkbox-group"
        data-orientation={orientation}
        className={
          typeof className === "function"
            ? (state) => cn("flex data-[disabled]:opacity-50", orientationClasses, className(state))
            : cn("flex data-[disabled]:opacity-50", orientationClasses, className)
        }
        {...props}
      />
    );
  },
);
CheckboxGroup.displayName = "CheckboxGroup";
