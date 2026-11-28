"use client";

import * as React from "react";
import {
  Download,
  Share2,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
} from "lucide-react";
import { cn } from "../../lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/card";
import { Button } from "../../components/button";

export interface HeuristicScoreItem {
  id: string;
  name: string;
  score: number;
  findingCount: number;
}

export interface EvaluationSummaryReportProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  projectName?: string;
  overallScore?: number;
  criticalCount?: number;
  mediumCount?: number;
  goodCount?: number;
  heuristics?: HeuristicScoreItem[];
  onExportPdf?: () => void;
  onShareReport?: () => void;
}

const SCORE_SEGMENTS = 10;

function scoreToneClass(score: number): string {
  if (score >= 80) return "bg-pulse-green-foreground";
  if (score >= 70) return "bg-primary";
  return "bg-amber-signal-foreground";
}

function scoreTextClass(score: number): string {
  if (score >= 80) return "text-pulse-green-foreground";
  if (score >= 70) return "text-foreground";
  return "text-amber-signal-foreground";
}

function SegmentedScoreMeter({
  value,
  label,
  compact = false,
}: {
  value: number;
  label: string;
  compact?: boolean;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)));
  const filledCount = Math.round((clamped / 100) * SCORE_SEGMENTS);
  const activeClass = scoreToneClass(clamped);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      data-slot="score-meter"
      className={cn(
        "flex items-center",
        compact ? "gap-1" : "w-full gap-1.5"
      )}
    >
      {Array.from({ length: SCORE_SEGMENTS }, (_, idx) => {
        const isFilled = idx < filledCount;
        return (
          <span
            key={idx}
            aria-hidden="true"
            data-filled={isFilled ? "true" : "false"}
            className={cn(
              "rounded-[2px] transition-colors duration-150",
              compact ? "h-2.5 w-2" : "h-1.5 flex-1",
              isFilled ? activeClass : "bg-secondary"
            )}
          />
        );
      })}
    </div>
  );
}

export function EvaluationSummaryReport({
  title = "Heuristic Evaluation Executive Report",
  projectName = "Usalyt Check Project",
  overallScore = 82,
  criticalCount = 3,
  mediumCount = 7,
  goodCount = 14,
  heuristics = [],
  onExportPdf,
  onShareReport,
  className,
  ...props
}: EvaluationSummaryReportProps) {
  const totalFindings = criticalCount + mediumCount + goodCount;

  return (
    <Card
      className={cn("overflow-hidden border border-border", className)}
      {...props}
    >
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-x-6 gap-y-4 space-y-0 border-b border-border/60 px-7 py-6">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <CardTitle className="text-xl font-semibold tracking-tight text-foreground">
            {title}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {projectName}
          </CardDescription>
        </div>

        {(onShareReport || onExportPdf) && (
          <div className="flex max-w-full flex-wrap items-center gap-2.5">
            {onShareReport && (
              <Button
                variant="outline"
                size="sm"
                onClick={onShareReport}
                className="gap-2 text-xs"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </Button>
            )}
            {onExportPdf && (
              <Button size="sm" onClick={onExportPdf} className="gap-2 text-xs">
                <Download className="h-3.5 w-3.5" />
                <span>Export PDF</span>
              </Button>
            )}
          </div>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-8 px-7 py-7">
        <div
          role="group"
          aria-label="Evaluation score summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-secondary/60 px-5 py-5">
            <span className="text-xs font-medium text-muted-foreground">
              Overall Usability
            </span>
            <div className="flex flex-wrap items-baseline gap-2 leading-none tabular-nums">
              <span className="text-3xl font-semibold leading-none tracking-tight text-foreground">
                {overallScore}
              </span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
            <SegmentedScoreMeter
              value={overallScore}
              label="Overall Usability Score"
            />
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-lg border border-coral-red/30 bg-coral-red/5 px-5 py-5">
            <div className="flex items-center gap-2 text-xs font-medium text-coral-red-foreground">
              <AlertOctagon className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0">Critical Issues</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2 leading-none tabular-nums">
              <span className="text-3xl font-semibold leading-none tracking-tight text-foreground">
                {criticalCount}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              Requires immediate fix
            </span>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-lg border border-signal-teal/30 bg-signal-teal/5 px-5 py-5">
            <div className="flex items-center gap-2 text-xs font-medium text-signal-teal-foreground">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0">Medium Issues</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2 leading-none tabular-nums">
              <span className="text-3xl font-semibold leading-none tracking-tight text-foreground">
                {mediumCount}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              Impacts efficiency
            </span>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-lg border border-pulse-green/30 bg-pulse-green/5 px-5 py-5">
            <div className="flex items-center gap-2 text-xs font-medium text-pulse-green-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="min-w-0">Positive Points</span>
            </div>
            <div className="flex flex-wrap items-baseline gap-2 leading-none tabular-nums">
              <span className="text-3xl font-semibold leading-none tracking-tight text-foreground">
                {goodCount}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              Follows best practices
            </span>
          </div>
        </div>

        {heuristics.length > 0 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h4 className="m-0 text-sm font-medium text-foreground">
                Heuristics performance
              </h4>
              <span className="text-xs text-muted-foreground tabular-nums">
                {heuristics.length}{" "}
                {heuristics.length === 1 ? "criterion" : "criteria"} evaluated
              </span>
            </div>

            <div className="divide-y divide-border/70 overflow-hidden rounded-lg border border-border bg-surface-base/40">
              {heuristics.map((item) => {
                const findingsLabel =
                  item.findingCount === 1
                    ? "1 finding"
                    : `${item.findingCount} findings`;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-3 px-5 py-4 transition-colors duration-150 hover:bg-secondary/50 sm:flex-row sm:items-center sm:justify-between sm:gap-x-6"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <span className="inline-flex w-8 shrink-0 items-center justify-center rounded-sm border border-border bg-secondary px-1.5 py-0.5 font-mono text-xs font-medium text-muted-foreground tabular-nums">
                        {item.id}
                      </span>
                      <span className="min-w-0 break-words text-sm font-medium text-foreground">
                        {item.name}
                      </span>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-5 gap-y-2 sm:justify-end">
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {findingsLabel}
                      </span>
                      <div className="flex items-center gap-3.5">
                        <SegmentedScoreMeter
                          value={item.score}
                          label={`${item.name} score`}
                          compact
                        />
                        <span
                          className={cn(
                            "w-11 text-right font-mono text-xs font-semibold tabular-nums",
                            scoreTextClass(item.score)
                          )}
                        >
                          {item.score}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border/60 px-7 py-4 text-xs text-muted-foreground">
        <span className="tabular-nums">
          Total Findings Audited: {totalFindings}
        </span>
        <span>Generated with Usalyt Check</span>
      </CardFooter>
    </Card>
  );
}
