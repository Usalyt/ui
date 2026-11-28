"use client";

import * as React from "react";
import { Trash2, Edit2, ExternalLink, Image as ImageIcon } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/card";
import { Badge } from "../../components/badge";
import { AspectRatio } from "../../components/aspect-ratio";
import { CopyButton } from "../../components/copy-button";
import { Button } from "../../components/button";

export type FindingSeverity = "CRITICAL" | "MEDIUM" | "GOOD";

export interface HeuristicFinding {
  id: string;
  heuristicId: string;
  heuristicTitle: string;
  severity: FindingSeverity;
  rating: number;
  selector: string;
  description: string;
  screenshotUrl?: string;
  createdAt?: string;
  evaluatorName?: string;
}

export interface HeuristicFindingCardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  finding: HeuristicFinding;
  onEdit?: (finding: HeuristicFinding) => void;
  onDelete?: (id: string) => void;
  onViewScreenshot?: (finding: HeuristicFinding) => void;
}

const SEVERITY_STEPS = 5;

function getSeverityBadgeVariant(severity: FindingSeverity) {
  switch (severity) {
    case "CRITICAL":
      return "coral-red" as const;
    case "MEDIUM":
      return "signal-teal" as const;
    case "GOOD":
      return "pulse-green" as const;
    default:
      return "neutral" as const;
  }
}

function getSeverityPipClass(severity: FindingSeverity): string {
  switch (severity) {
    case "CRITICAL":
      return "bg-coral-red-foreground";
    case "MEDIUM":
      return "bg-signal-teal-foreground";
    case "GOOD":
      return "bg-pulse-green-foreground";
    default:
      return "bg-primary";
  }
}

export function HeuristicFindingCard({
  finding,
  onEdit,
  onDelete,
  onViewScreenshot,
  className,
  ...props
}: HeuristicFindingCardProps) {
  const filledSteps = Math.min(
    SEVERITY_STEPS,
    Math.max(0, Math.round(finding.rating))
  );
  const pipActiveClass = getSeverityPipClass(finding.severity);

  return (
    <Card
      className={cn(
        "overflow-hidden border border-border bg-card text-card-foreground",
        className
      )}
      {...props}
    >
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-3 space-y-0 border-b border-border/60 px-6 py-5">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <CardTitle className="break-words text-base font-semibold tracking-tight text-card-foreground">
            {finding.heuristicTitle}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-sm border border-border bg-secondary px-2 py-0.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
              {finding.heuristicId}
            </span>
            <Badge variant={getSeverityBadgeVariant(finding.severity)}>
              {finding.severity}
            </Badge>
          </div>
        </div>

        {(onEdit || onDelete) && (
          <div className="flex shrink-0 items-center gap-1.5">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={() => onEdit(finding)}
                aria-label="Edit finding"
              >
                <Edit2 className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-coral-red-foreground"
                onClick={() => onDelete(finding.id)}
                aria-label="Delete finding"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-5 px-6 py-6">
        {finding.screenshotUrl ? (
          <div className="group relative overflow-hidden rounded-lg border border-border bg-secondary">
            <AspectRatio ratio={16 / 9}>
              <img
                src={finding.screenshotUrl}
                alt={`Screenshot for finding on ${finding.selector}`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </AspectRatio>
            {onViewScreenshot && (
              <Button
                variant="secondary"
                size="sm"
                className="absolute bottom-3 right-3 gap-1.5 text-xs opacity-0 transition-opacity focus-visible:opacity-100 group-focus-within:opacity-100 group-hover:opacity-100"
                onClick={() => onViewScreenshot(finding)}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Expand</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2.5 rounded-lg border border-dashed border-border bg-secondary/40 px-5 py-8 text-xs text-muted-foreground">
            <ImageIcon className="h-4 w-4 shrink-0" />
            <span>No screenshot captured</span>
          </div>
        )}

        <div className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-border bg-secondary px-4 py-2.5 font-mono text-xs">
          <span className="min-w-0 flex-1 truncate text-foreground">
            {finding.selector}
          </span>
          <CopyButton
            value={finding.selector}
            className="h-8 w-8 shrink-0 text-muted-foreground"
          />
        </div>

        <div className="flex flex-col gap-3.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <span className="min-w-0 font-medium text-muted-foreground">
              Usability Severity Score
            </span>
            <div
              className="flex shrink-0 items-center gap-3"
              aria-label={`Usability severity score: ${finding.rating} of ${SEVERITY_STEPS}`}
            >
              <div className="flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: SEVERITY_STEPS }, (_, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "h-2 w-3.5 rounded-[2px]",
                      idx < filledSteps ? pipActiveClass : "bg-secondary"
                    )}
                  />
                ))}
              </div>
              <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                {finding.rating} / {SEVERITY_STEPS}
              </span>
            </div>
          </div>

          <p className="m-0 break-words text-sm leading-relaxed text-foreground">
            {finding.description}
          </p>
        </div>
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border/60 px-6 py-4 text-xs text-muted-foreground">
        <span>
          {finding.evaluatorName
            ? `Evaluated by ${finding.evaluatorName}`
            : "Audited element"}
        </span>
        {finding.createdAt && (
          <span className="tabular-nums">{finding.createdAt}</span>
        )}
      </CardFooter>
    </Card>
  );
}
