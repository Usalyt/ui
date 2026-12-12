import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

// Variant palette: success = pulse-green, destructive = coral-red,
// warning = amber-signal, info = signal-teal.
// Ink pairs are theme-calibrated tokens: every text/icon pair holds
// >= 4.5:1 in BOTH themes (see src/test/palette-contract.test.ts).
export const alertVariants = cva(
  "box-border relative w-full rounded-lg border px-5 py-4 backdrop-blur-md transition-[border-color,background-color,color] duration-200 [&>svg~*]:pl-8 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-5 [&>svg]:top-4",
  {
    variants: {
      variant: {
        default: "bg-secondary/70 border-border text-foreground [&>svg]:text-foreground",
        destructive:
          "border-coral-red/40 bg-coral-red/10 text-coral-red-foreground [&>svg]:text-coral-red-foreground",
        success:
          "border-pulse-green/40 bg-pulse-green/10 text-pulse-green-foreground [&>svg]:text-pulse-green-foreground",
        warning:
          "border-amber-signal/40 bg-amber-signal/10 text-amber-signal-foreground [&>svg]:text-amber-signal-foreground",
        info: "border-signal-teal/40 bg-signal-teal/10 text-signal-teal-foreground [&>svg]:text-signal-teal-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const Alert = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof alertVariants>
>(({ className, variant, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="alert"
    role="alert"
    className={cn(alertVariants({ variant }), className)}
    {...props}
  />
));
Alert.displayName = "Alert";

const AlertTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h5
      ref={ref}
      data-slot="alert-title"
      className={cn(
        "m-0 mb-1.5 text-sm font-semibold leading-none tracking-tight text-balance",
        className,
      )}
      {...props}
    />
  ),
);
AlertTitle.displayName = "AlertTitle";

const AlertDescription = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn("text-xs leading-relaxed opacity-90 text-pretty", className)}
      {...props}
    />
  ),
);
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
