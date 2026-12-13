"use client";

import * as React from "react";
import { Plus, HelpCircle } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "../../components/button";

export interface EmptyStateBlockProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  actionLabel?: string;
  secondaryActionLabel?: string;
  onAction?: () => void;
  onSecondaryAction?: () => void;
}

export function EmptyStateBlock({
  icon,
  title = "No items yet",
  description = "Get started by creating a new item or importing existing data.",
  actionLabel = "Create item",
  secondaryActionLabel,
  onAction,
  onSecondaryAction,
  className,
  ...props
}: EmptyStateBlockProps) {
  const titleId = React.useId();
  const descriptionId = React.useId();

  return (
    <div
      data-slot="empty-state-block"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-secondary/40 px-8 py-12 text-center max-w-lg mx-auto",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary border border-border text-muted-foreground mb-5"
      >
        {icon ?? <HelpCircle className="h-6 w-6" />}
      </div>

      <h3 id={titleId} className="m-0 text-base font-semibold text-foreground mb-2">
        {title}
      </h3>
      <p
        id={descriptionId}
        className="m-0 text-sm text-muted-foreground max-w-sm mb-7 leading-relaxed"
      >
        {description}
      </p>

      <div className="flex w-full max-w-full flex-wrap items-center justify-center gap-3.5">
        {secondaryActionLabel && onSecondaryAction && (
          <Button
            variant="outline"
            size="sm"
            onClick={onSecondaryAction}
            className="h-auto min-h-8 max-w-full whitespace-normal py-2 text-center text-xs"
          >
            {secondaryActionLabel}
          </Button>
        )}
        {actionLabel && onAction && (
          <Button
            size="sm"
            onClick={onAction}
            className="h-auto min-h-8 max-w-full gap-1.5 whitespace-normal py-2 text-center text-xs"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>{actionLabel}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
