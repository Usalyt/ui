"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { AlertCircle, CheckCircle2, ChevronDown, Circle, Loader2, Terminal } from "lucide-react";
import { cn } from "../../lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../collapsible";

export type AgentTraceStatus = "pending" | "running" | "complete" | "error";

const traceStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider tabular-nums",
  {
    variants: {
      status: {
        pending: "border-border bg-foreground/5 text-muted-foreground",
        running: "border-amber-signal/40 bg-amber-signal/10 text-amber-signal-foreground",
        complete: "border-pulse-green/40 bg-pulse-green/10 text-pulse-green-foreground",
        error: "border-coral-red/40 bg-coral-red/10 text-coral-red-foreground",
      },
    },
    defaultVariants: {
      status: "pending",
    },
  },
);

const STATUS_LABELS: Record<AgentTraceStatus, string> = {
  pending: "PENDING",
  running: "RUNNING",
  complete: "COMPLETE",
  error: "ERROR",
};

function StatusIcon({ status }: { status: AgentTraceStatus }) {
  switch (status) {
    case "running":
      return (
        <Loader2
          className="size-3 shrink-0 animate-spin motion-reduce:animate-none"
          aria-hidden="true"
        />
      );
    case "complete":
      return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
    case "error":
      return <AlertCircle className="size-3 shrink-0" aria-hidden="true" />;
    default:
      return <Circle className="size-3 shrink-0" aria-hidden="true" />;
  }
}

function formatDuration(duration?: string | number): string | null {
  if (duration === undefined || duration === null) return null;
  if (typeof duration === "string") return duration;
  if (duration < 1000) return `${Math.round(duration)}ms`;
  return `${(duration / 1000).toFixed(2)}s`;
}

function formatPayload(payload: unknown): string {
  if (typeof payload === "string") return payload;
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return String(payload);
  }
}

export interface AgentTraceProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AgentTrace = React.forwardRef<HTMLDivElement, AgentTraceProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="agent-trace"
      className={cn(
        "box-border overflow-hidden rounded-lg border border-border bg-card text-card-foreground shadow-(--shadow-inset-hairline)",
        className,
      )}
      {...props}
    />
  ),
);
AgentTrace.displayName = "AgentTrace";

export interface AgentTraceHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  status?: AgentTraceStatus;
  duration?: string | number;
  stepCount?: number;
}

export const AgentTraceHeader = React.forwardRef<HTMLDivElement, AgentTraceHeaderProps>(
  ({ className, title, status, duration, stepCount, children, ...props }, ref) => {
    const formattedDuration = formatDuration(duration);

    return (
      <div
        ref={ref}
        data-slot="agent-trace-header"
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/50 px-4 py-2.5",
          className,
        )}
        {...props}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {title ? (
            <span className="truncate text-sm font-semibold tracking-tight text-foreground">
              {title}
            </span>
          ) : null}
          {status ? (
            <span className={traceStatusBadgeVariants({ status })}>
              <StatusIcon status={status} />
              {STATUS_LABELS[status]}
            </span>
          ) : null}
          {stepCount !== undefined ? (
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {stepCount} {stepCount === 1 ? "step" : "steps"}
            </span>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {formattedDuration ? (
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {formattedDuration}
            </span>
          ) : null}
          {children}
        </div>
      </div>
    );
  },
);
AgentTraceHeader.displayName = "AgentTraceHeader";

export interface AgentTraceStepProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  status?: AgentTraceStatus;
  duration?: string | number;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const AgentTraceStep = React.forwardRef<HTMLDivElement, AgentTraceStepProps>(
  (
    {
      className,
      title,
      status = "pending",
      duration,
      defaultOpen = false,
      open,
      onOpenChange,
      children,
      ...props
    },
    ref,
  ) => {
    const formattedDuration = formatDuration(duration);
    const hasContent = React.Children.count(children) > 0;

    const stepRowContent = (
      <>
        <span className="flex min-w-0 items-center gap-2.5">
          <span className={traceStatusBadgeVariants({ status })}>
            <StatusIcon status={status} />
            {STATUS_LABELS[status]}
          </span>
          <span className="truncate text-sm font-medium text-foreground">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2.5">
          {formattedDuration ? (
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {formattedDuration}
            </span>
          ) : null}
          {hasContent ? (
            <ChevronDown
              aria-hidden="true"
              className="size-4 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none group-data-[panel-open]:rotate-180"
            />
          ) : null}
        </span>
      </>
    );

    return (
      <div
        ref={ref}
        data-slot="agent-trace-step"
        data-status={status}
        className={cn("border-b border-border last:border-b-0", className)}
        {...props}
      >
        {hasContent ? (
          <Collapsible defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
            <CollapsibleTrigger className="group flex w-full cursor-pointer items-center justify-between gap-3 bg-transparent px-4 py-2.5 text-left transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              {stepRowContent}
            </CollapsibleTrigger>
            <CollapsibleContent>{children}</CollapsibleContent>
          </Collapsible>
        ) : (
          <div
            data-slot="agent-trace-step-header"
            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left"
          >
            {stepRowContent}
          </div>
        )}
      </div>
    );
  },
);
AgentTraceStep.displayName = "AgentTraceStep";

export interface AgentTraceContentProps extends React.HTMLAttributes<HTMLDivElement> {}

export const AgentTraceContent = React.forwardRef<HTMLDivElement, AgentTraceContentProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="agent-trace-content"
      className={cn(
        "space-y-2.5 border-t border-border/60 bg-field px-4 py-3 text-xs leading-relaxed text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
);
AgentTraceContent.displayName = "AgentTraceContent";

export interface AgentTraceToolCallProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  status?: AgentTraceStatus;
  duration?: string | number;
  input?: unknown;
  output?: unknown;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export const AgentTraceToolCall = React.forwardRef<HTMLDivElement, AgentTraceToolCallProps>(
  (
    {
      className,
      name,
      status = "complete",
      duration,
      input,
      output,
      defaultOpen = false,
      open,
      onOpenChange,
      children,
      ...props
    },
    ref,
  ) => {
    const formattedDuration = formatDuration(duration);
    const hasDetails =
      input !== undefined || output !== undefined || React.Children.count(children) > 0;

    const toolCallRowContent = (
      <>
        <span className="flex min-w-0 items-center gap-2">
          <Terminal className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <span className="truncate font-mono text-xs font-medium text-foreground">{name}</span>
          <span className={traceStatusBadgeVariants({ status })}>
            <StatusIcon status={status} />
            {STATUS_LABELS[status]}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {formattedDuration ? (
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {formattedDuration}
            </span>
          ) : null}
          {hasDetails ? (
            <ChevronDown
              aria-hidden="true"
              className="size-3.5 text-muted-foreground transition-transform duration-150 motion-reduce:transition-none group-data-[panel-open]:rotate-180"
            />
          ) : null}
        </span>
      </>
    );

    return (
      <div
        ref={ref}
        data-slot="agent-trace-tool-call"
        data-status={status}
        className={cn(
          "overflow-hidden rounded-md border border-border bg-card text-card-foreground",
          className,
        )}
        {...props}
      >
        {hasDetails ? (
          <Collapsible defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}>
            <CollapsibleTrigger className="group flex w-full cursor-pointer items-center justify-between gap-2.5 bg-transparent px-3 py-2 text-left transition-colors duration-150 motion-reduce:transition-none hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              {toolCallRowContent}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="space-y-2.5 border-t border-border/60 bg-field p-3">
                {input !== undefined ? (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Input
                    </div>
                    <pre className="m-0 overflow-x-auto rounded-sm border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                      <code>{formatPayload(input)}</code>
                    </pre>
                  </div>
                ) : null}
                {output !== undefined ? (
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Output
                    </div>
                    <pre className="m-0 overflow-x-auto rounded-sm border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                      <code>{formatPayload(output)}</code>
                    </pre>
                  </div>
                ) : null}
                {children}
              </div>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <div
            data-slot="agent-trace-tool-call-header"
            className="flex w-full items-center justify-between gap-2.5 px-3 py-2 text-left"
          >
            {toolCallRowContent}
          </div>
        )}
      </div>
    );
  },
);
AgentTraceToolCall.displayName = "AgentTraceToolCall";
