"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { Button, type ButtonProps } from "../button";

export const inputGroupVariants = cva(
  "group/input-group relative box-border flex w-full items-center rounded-md border border-input bg-field text-foreground transition-[border-color,box-shadow,background-color] duration-150 ease-out motion-reduce:transition-none has-[:focus-visible]:border-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-0 has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:items-stretch has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:items-stretch has-[>textarea]:h-auto",
  {
    variants: {
      size: {
        sm: "min-h-8 text-xs",
        md: "min-h-9 text-sm",
        lg: "min-h-10 text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface InputGroupProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof inputGroupVariants> {}

export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className, size, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      data-slot="input-group"
      className={cn(inputGroupVariants({ size }), className)}
      {...props}
    />
  ),
);
InputGroup.displayName = "InputGroup";

export const inputGroupAddonVariants = cva(
  "flex shrink-0 cursor-text items-center gap-1.5 text-sm font-medium text-muted-foreground select-none [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start": "order-first pl-3 pr-1.5",
        "inline-end": "order-last pr-3 pl-1.5",
        "block-start":
          "order-first w-full justify-between border-b border-border/60 px-3 pt-2.5 pb-2",
        "block-end": "order-last w-full justify-between border-t border-border/60 px-3 pt-2 pb-2.5",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

export interface InputGroupAddonProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof inputGroupAddonVariants> {}

export const InputGroupAddon = React.forwardRef<HTMLDivElement, InputGroupAddonProps>(
  ({ className, align = "inline-start", onMouseDown, ...props }, ref) => {
    const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
      onMouseDown?.(event);
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("button, a, input, textarea, select")) {
        return;
      }
      const group = event.currentTarget.closest('[data-slot="input-group"]');
      const control = group?.querySelector<HTMLInputElement | HTMLTextAreaElement>(
        '[data-slot="input-group-control"]:not(:disabled)',
      );
      if (control) {
        event.preventDefault();
        control.focus();
      }
    };

    return (
      <div
        ref={ref}
        role="presentation"
        data-slot="input-group-addon"
        data-align={align ?? "inline-start"}
        onMouseDown={handleMouseDown}
        className={cn(inputGroupAddonVariants({ align }), className)}
        {...props}
      />
    );
  },
);
InputGroupAddon.displayName = "InputGroupAddon";

export interface InputGroupInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const InputGroupInput = React.forwardRef<HTMLInputElement, InputGroupInputProps>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      data-slot="input-group-control"
      className={cn(
        "box-border flex h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-3 py-1.5 text-sm text-foreground shadow-none placeholder:text-fog focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
InputGroupInput.displayName = "InputGroupInput";

export interface InputGroupTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const InputGroupTextarea = React.forwardRef<HTMLTextAreaElement, InputGroupTextareaProps>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot="input-group-control"
      className={cn(
        "box-border flex min-h-20 w-full min-w-0 flex-1 resize-none rounded-none border-0 bg-transparent px-3 py-2.5 text-sm text-foreground shadow-none placeholder:text-fog focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
InputGroupTextarea.displayName = "InputGroupTextarea";

export interface InputGroupTextProps extends React.HTMLAttributes<HTMLSpanElement> {}

export const InputGroupText = React.forwardRef<HTMLSpanElement, InputGroupTextProps>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="input-group-text"
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  ),
);
InputGroupText.displayName = "InputGroupText";

const inputGroupButtonSizeVariants = cva("shrink-0 shadow-none", {
  variants: {
    size: {
      xs: "h-6 gap-1 rounded-sm px-2 text-xs",
      "icon-xs": "size-6 rounded-sm p-0",
      sm: "h-7 gap-1.5 rounded-sm px-2.5 text-xs",
      "icon-sm": "size-7 rounded-sm p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

export interface InputGroupButtonProps
  extends Omit<ButtonProps, "size">, VariantProps<typeof inputGroupButtonSizeVariants> {}

export const InputGroupButton = React.forwardRef<HTMLButtonElement, InputGroupButtonProps>(
  ({ className, variant = "ghost", size = "xs", type = "button", ...props }, ref) => (
    <Button
      ref={ref}
      data-slot="input-group-button"
      type={type}
      variant={variant}
      size="sm"
      className={cn(inputGroupButtonSizeVariants({ size }), className)}
      {...props}
    />
  ),
);
InputGroupButton.displayName = "InputGroupButton";
