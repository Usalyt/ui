"use client";

import * as React from "react";
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "../../lib/utils";

export type FieldProps = React.ComponentPropsWithoutRef<typeof BaseField.Root>;

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, ...props }, ref) => (
    <BaseField.Root
      ref={ref}
      data-slot="field"
      className={
        typeof className === "function"
          ? (state) => cn("flex w-full flex-col gap-1.5", className(state))
          : cn("flex w-full flex-col gap-1.5", className)
      }
      {...props}
    />
  ),
);
Field.displayName = "Field";

export type FieldLabelProps = React.ComponentPropsWithoutRef<typeof BaseField.Label>;

export const FieldLabel = React.forwardRef<HTMLElement, FieldLabelProps>(
  ({ className, ...props }, ref) => (
    <BaseField.Label
      ref={ref}
      data-slot="field-label"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "text-sm font-medium leading-none text-foreground select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70 data-[invalid]:text-coral-red-foreground",
                className(state),
              )
          : cn(
              "text-sm font-medium leading-none text-foreground select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-70 data-[invalid]:text-coral-red-foreground",
              className,
            )
      }
      {...props}
    />
  ),
);
FieldLabel.displayName = "FieldLabel";

export type FieldControlProps = React.ComponentPropsWithoutRef<typeof BaseField.Control>;

export const FieldControl = React.forwardRef<HTMLElement, FieldControlProps>(
  ({ className, ...props }, ref) => (
    <BaseField.Control
      ref={ref}
      data-slot="field-control"
      className={
        typeof className === "function"
          ? (state) =>
              cn(
                "box-border flex h-9 w-full rounded-md border border-input bg-field px-3.5 py-2 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-fog focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 data-[invalid]:border-destructive data-[invalid]:focus-visible:ring-destructive motion-reduce:transition-none",
                className(state),
              )
          : cn(
              "box-border flex h-9 w-full rounded-md border border-input bg-field px-3.5 py-2 text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out placeholder:text-fog focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-50 data-[invalid]:border-destructive data-[invalid]:focus-visible:ring-destructive motion-reduce:transition-none",
              className,
            )
      }
      {...props}
    />
  ),
);
FieldControl.displayName = "FieldControl";

export type FieldDescriptionProps = React.ComponentPropsWithoutRef<typeof BaseField.Description>;

export const FieldDescription = React.forwardRef<HTMLParagraphElement, FieldDescriptionProps>(
  ({ className, ...props }, ref) => (
    <BaseField.Description
      ref={ref}
      data-slot="field-description"
      className={
        typeof className === "function"
          ? (state) => cn("text-xs leading-relaxed text-muted-foreground", className(state))
          : cn("text-xs leading-relaxed text-muted-foreground", className)
      }
      {...props}
    />
  ),
);
FieldDescription.displayName = "FieldDescription";

export type FieldErrorProps = React.ComponentPropsWithoutRef<typeof BaseField.Error>;

export const FieldError = React.forwardRef<HTMLDivElement, FieldErrorProps>(
  ({ className, ...props }, ref) => (
    <BaseField.Error
      ref={ref}
      data-slot="field-error"
      className={
        typeof className === "function"
          ? (state) => cn("text-xs font-medium text-coral-red-foreground", className(state))
          : cn("text-xs font-medium text-coral-red-foreground", className)
      }
      {...props}
    />
  ),
);
FieldError.displayName = "FieldError";

export const FieldValidity = BaseField.Validity;
export type FieldValidityProps = React.ComponentPropsWithoutRef<typeof BaseField.Validity>;
