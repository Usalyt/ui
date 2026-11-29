import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

export const buttonVariants = cva(
  "box-border inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent text-sm font-medium transition-[background-color,border-color,color,fill,stroke,opacity,box-shadow,transform] duration-150 ease-out active:translate-y-[1px] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-focus tracking-[-0.011em]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-border bg-card text-foreground shadow-(--shadow-inset-hairline) hover:bg-accent hover:text-accent-foreground hover:border-hairline-strong",
        secondary:
          "border border-border bg-secondary text-secondary-foreground shadow-(--shadow-inset-hairline) hover:bg-accent hover:border-hairline-strong",
        ghost: "bg-transparent hover:bg-accent hover:text-accent-foreground text-foreground",
        link: "bg-transparent text-primary underline-offset-4 hover:underline",
        pill: "bg-foreground text-background rounded-full hover:bg-foreground/90 font-medium",
      },
      size: {
        sm: "h-8 px-3 py-1.5 text-xs",
        md: "h-9 px-4 py-2",
        lg: "h-10 px-6 py-2.5 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  render?: React.ComponentPropsWithoutRef<typeof BaseButton>["render"];
  loading?: boolean;
  loadingLabel?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      render,
      loading = false,
      loadingLabel = "Loading...",
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    if (asChild && React.isValidElement(children)) {
      const childElement = children as React.ReactElement<{
        className?: string;
        children?: React.ReactNode;
      }>;
      return React.cloneElement(childElement, {
        ...props,
        ...(childElement.props as Record<string, unknown>),
        ref,
        "aria-disabled": isDisabled || undefined,
        "aria-busy": loading || undefined,
        className: cn(
          buttonVariants({ variant, size, className }),
          childElement.props.className
        ),
      } as React.Attributes & Record<string, unknown>);
    }

    if (render && React.isValidElement(render) && render.type === "a") {
      const anchorElement = render as React.ReactElement<{
        className?: string;
        children?: React.ReactNode;
      }>;
      return React.cloneElement(
        anchorElement,
        {
          ...props,
          ...(anchorElement.props as Record<string, unknown>),
          ref,
          "aria-disabled": isDisabled || undefined,
          "aria-busy": loading || undefined,
          className: cn(
            buttonVariants({ variant, size, className }),
            anchorElement.props.className
          ),
        } as React.Attributes & Record<string, unknown>,
        anchorElement.props.children ?? children
      );
    }

    const customRender = render ?? <button />;
    const isNativeButton =
      !render || (React.isValidElement(render) && render.type === "button");

    return (
      <BaseButton
        ref={ref}
        data-slot="button"
        type={isNativeButton ? type : undefined}
        nativeButton={isNativeButton}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        render={customRender}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {loading ? (
          <>
            <Loader2
              data-testid="button-spinner"
              className="h-4 w-4 animate-spin shrink-0"
              aria-hidden="true"
            />
            <span className="sr-only">{loadingLabel}</span>
            {children}
          </>
        ) : (
          children
        )}
      </BaseButton>
    );
  }
);

Button.displayName = "Button";
