"use client";

import * as React from "react";
import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import { cn } from "../../lib/utils";

export type FieldsetProps = React.ComponentPropsWithoutRef<typeof BaseFieldset.Root>;

export const Fieldset = React.forwardRef<HTMLElement, FieldsetProps>(
  ({ className, ...props }, ref) => (
    <BaseFieldset.Root
      ref={ref}
      data-slot="fieldset"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "flex w-full flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground data-[disabled]:opacity-60",
                className(state),
              )
          : cn(
              "flex w-full flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground data-[disabled]:opacity-60",
              className,
            )
      }
      {...props}
    />
  ),
);
Fieldset.displayName = "Fieldset";

export type FieldsetLegendProps = React.ComponentPropsWithoutRef<typeof BaseFieldset.Legend>;

export const FieldsetLegend = React.forwardRef<HTMLDivElement, FieldsetLegendProps>(
  ({ className, ...props }, ref) => (
    <BaseFieldset.Legend
      ref={ref}
      data-slot="fieldset-legend"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "text-sm font-semibold leading-none tracking-tight text-foreground",
                className(state),
              )
          : cn("text-sm font-semibold leading-none tracking-tight text-foreground", className)
      }
      {...props}
    />
  ),
);
FieldsetLegend.displayName = "FieldsetLegend";
