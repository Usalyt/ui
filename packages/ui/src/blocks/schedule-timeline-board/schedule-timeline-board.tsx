"use client";

import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "../../components/button";
import { cn } from "../../lib/utils";

export type ScheduleEventStatus =
  | "confirmed"
  | "in-progress"
  | "completed"
  | "attention";

export interface ScheduleResource {
  id: string;
  name: string;
  meta: string;
  initials: string;
}

export interface ScheduleEventItem {
  id: string;
  resourceId: string;
  title: string;
  subtitle: string;
  owner: string;
  timeRange: string;
  /** 0-based start column across the hours grid. */
  startCol: number;
  /** Number of columns the event spans. */
  spanCols: number;
  status: ScheduleEventStatus;
  verification?: string;
  note?: string;
}

export interface ScheduleTimelineBoardProps {
  title?: string;
  subtitle?: string;
  dateLabel?: string;
  hours?: string[];
  currentTimeHour?: string;
  currentTimeLabel?: string;
  /** Horizontal offset (0..100) for the live time indicator across the hour columns. */
  currentTimePercent?: number;
  coverageNotice?: string;
  resources: ScheduleResource[];
  events: ScheduleEventItem[];
  defaultSelectedEventId?: string | null;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  openDetailLabel?: string;
  onOpenDetail?: (event: ScheduleEventItem) => void;
  secondaryDetailLabel?: string;
  onSecondaryDetail?: (event: ScheduleEventItem) => void;
  footerSummary?: string;
  footerHint?: string;
  className?: string;
}

const DEFAULT_HOURS = [
  "7 AM",
  "8 AM",
  "9 AM",
  "10 AM",
  "11 AM",
  "12 PM",
  "1 PM",
  "2 PM",
  "3 PM",
  "4 PM",
  "5 PM",
  "6 PM",
];

export function ScheduleTimelineBoard({
  title = "Schedule",
  subtitle = "Monday, Oct 5 · 48 reviews · 14 coordinators active",
  dateLabel = "Today",
  hours = DEFAULT_HOURS,
  currentTimeHour = "1 PM",
  currentTimeLabel = "1:38",
  currentTimePercent = 54.16,
  coverageNotice = "All covered · 48 of 48 reviews assigned",
  resources,
  events,
  defaultSelectedEventId,
  primaryActionLabel = "New review",
  onPrimaryAction,
  openDetailLabel = "Open audit",
  onOpenDetail,
  secondaryDetailLabel = "Finding",
  onSecondaryDetail,
  footerSummary,
  footerHint = "Select any schedule block to inspect details",
  className,
}: ScheduleTimelineBoardProps) {
  const [rangeMode, setRangeMode] = React.useState<"day" | "week">("day");
  const [groupMode, setGroupMode] = React.useState<"reviewers" | "projects">(
    "reviewers"
  );
  const [selectedEventId, setSelectedEventId] = React.useState<string | null>(
    defaultSelectedEventId !== undefined
      ? defaultSelectedEventId
      : (events[1]?.id ?? events[0]?.id ?? null)
  );

  const selectedEvent = React.useMemo(
    () => events.find((item) => item.id === selectedEventId) ?? null,
    [events, selectedEventId]
  );

  if (resources.length === 0) {
    return (
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-secondary/30 px-8 py-16 text-center",
          className
        )}
      >
        <p className="m-0 text-sm font-medium text-foreground">
          No scheduled coordinators yet
        </p>
        <p className="m-0 mt-2 max-w-sm text-xs text-muted-foreground">
          Assign coordinators or review windows to populate the timeline board.
        </p>
        {onPrimaryAction && (
          <Button size="sm" onClick={onPrimaryAction} className="mt-5 gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            <span>{primaryActionLabel}</span>
          </Button>
        )}
      </div>
    );
  }

  const colCount = hours.length;

  return (
    <div className={cn("@container flex w-full flex-col gap-6", className)}>
      {/* Header & Operational Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-xl font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <p className="m-0 text-sm text-muted-foreground tabular-nums">
            {subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date stepper */}
          <div className="inline-flex items-center rounded-md border border-border bg-card text-xs">
            <button
              type="button"
              aria-label="Previous period"
              className="px-2.5 py-2 text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="border-x border-border px-3 py-2 font-medium text-foreground">
              {dateLabel}
            </span>
            <button
              type="button"
              aria-label="Next period"
              className="px-2.5 py-2 text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Day / Week segmented control */}
          <div
            role="group"
            aria-label="Time range"
            className="inline-flex rounded-md border border-border bg-secondary p-1 text-xs"
          >
            {(["day", "week"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={rangeMode === mode}
                onClick={() => setRangeMode(mode)}
                className={cn(
                  "rounded-sm px-3 py-1 font-medium capitalize transition-colors duration-150 cursor-pointer",
                  rangeMode === mode
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Reviewers / Projects segmented control */}
          <div
            role="group"
            aria-label="Grouping"
            className="hidden rounded-md border border-border bg-secondary p-1 text-xs @[48rem]:inline-flex"
          >
            {(["reviewers", "projects"] as const).map((group) => (
              <button
                key={group}
                type="button"
                aria-pressed={groupMode === group}
                onClick={() => setGroupMode(group)}
                className={cn(
                  "rounded-sm px-3 py-1 font-medium capitalize transition-colors duration-150 cursor-pointer",
                  groupMode === group
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {group}
              </button>
            ))}
          </div>

          <span className="hidden items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground @[60rem]:inline-flex">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>All areas</span>
          </span>

          <Button
            size="sm"
            onClick={onPrimaryAction}
            className="gap-1.5 px-4 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{primaryActionLabel}</span>
          </Button>
        </div>
      </div>

      {/* Coverage Status Bar & Legend */}
      {coverageNotice && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-pulse-green/30 bg-pulse-green/10 px-5 py-3 text-xs">
          <span className="flex items-center gap-2.5 font-medium text-pulse-green-foreground">
            <Check className="h-4 w-4 shrink-0" />
            <span>{coverageNotice}</span>
          </span>
          <div className="flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs border border-border bg-secondary" />
              Confirmed
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
              In progress
            </span>
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-xs border border-coral-red/50 bg-coral-red/15" />
              Needs attention
            </span>
          </div>
        </div>
      )}

      {/* Timeline Grid Canvas */}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <div className="min-w-[740px]">
          {/* Column Header */}
          <div
            className="grid border-b border-border bg-secondary/40 text-xs text-muted-foreground"
            style={{
              gridTemplateColumns: `184px repeat(${colCount}, minmax(0, 1fr))`,
            }}
          >
            <div className="border-r border-border px-4 py-3 font-medium">
              {groupMode === "reviewers" ? "Coordinator" : "Project"}
            </div>
            {hours.map((hour) => (
              <div
                key={hour}
                className="relative border-r border-border/40 px-1.5 py-3 text-center font-mono text-[11px] tabular-nums last:border-r-0"
              >
                {hour === currentTimeHour ? (
                  <span className="rounded-sm bg-primary px-1.5 py-0.5 font-semibold text-primary-foreground">
                    {currentTimeLabel}
                  </span>
                ) : (
                  hour
                )}
              </div>
            ))}
          </div>

          {/* Resource Rows */}
          <div className="relative divide-y divide-border/70">
            {/* Live Time Indicator Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-primary/55"
              style={{
                left: `calc(184px + (100% - 184px) * ${currentTimePercent / 100})`,
              }}
            />

            {resources.map((resource) => {
              const rowEvents = events.filter(
                (event) => event.resourceId === resource.id
              );

              return (
                <div
                  key={resource.id}
                  className="grid items-center"
                  style={{
                    gridTemplateColumns: `184px minmax(0, 1fr)`,
                  }}
                >
                  {/* Coordinator Cell */}
                  <div className="flex items-center gap-3 border-r border-border px-4 py-3.5">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[11px] font-semibold text-foreground">
                      {resource.initials}
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <div className="truncate text-xs font-medium text-foreground">
                        {resource.name}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground tabular-nums">
                        {resource.meta}
                      </div>
                    </div>
                  </div>

                  {/* Time Track */}
                  <div
                    className="relative grid px-1.5 py-2.5"
                    style={{
                      gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
                    }}
                  >
                    {rowEvents.map((event) => {
                      const isSelected = selectedEvent?.id === event.id;
                      const toneClasses =
                        event.status === "in-progress"
                          ? "border-primary bg-primary text-primary-foreground"
                          : event.status === "attention"
                            ? "border-dashed border-coral-red/50 bg-coral-red/10 text-coral-red-foreground"
                            : event.status === "completed"
                              ? "border-foreground/45 bg-secondary text-foreground"
                              : "border-border bg-secondary/75 text-foreground hover:border-hairline-strong";

                      return (
                        <button
                          key={event.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() =>
                            setSelectedEventId((curr) =>
                              curr === event.id ? null : event.id
                            )
                          }
                          style={{
                            gridColumn: `${event.startCol + 1} / span ${event.spanCols}`,
                          }}
                          className={cn(
                            "mx-1 flex flex-col gap-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors duration-150 cursor-pointer",
                            toneClasses,
                            isSelected &&
                              "ring-2 ring-ring ring-offset-2 ring-offset-card"
                          )}
                        >
                          <span className="truncate text-xs font-medium leading-snug">
                            {event.title}
                          </span>
                          <span className="truncate font-mono text-[11px] opacity-80 tabular-nums">
                            {event.timeRange.split(" to ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Block Inspector Panel (container-responsive, zero overlap at any width) */}
      {selectedEvent && (
        <div
          role="region"
          aria-label={`Selected schedule item: ${selectedEvent.title}`}
          className="rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-(--shadow-md)"
        >
          <div className="flex flex-col gap-5 @[64rem]:flex-row @[64rem]:items-center @[64rem]:justify-between">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary text-xs font-semibold text-foreground">
                  {selectedEvent.title.slice(0, 2).toUpperCase()}
                </span>
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-popover-foreground">
                      {selectedEvent.title}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-foreground capitalize">
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {selectedEvent.status.replace("-", " ")}
                    </span>
                  </div>
                  <p className="m-0 text-xs text-muted-foreground">
                    {selectedEvent.subtitle}
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Close inspector"
                onClick={() => setSelectedEventId(null)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer @[64rem]:hidden"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-4 border-y border-border/70 py-4 text-xs @[34rem]:grid-cols-3 @[64rem]:border-y-0 @[64rem]:border-x @[64rem]:px-6 @[64rem]:py-0">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="text-muted-foreground">Window</div>
                <div className="font-medium text-popover-foreground tabular-nums">
                  {selectedEvent.timeRange}
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <div className="text-muted-foreground">Owner</div>
                <div className="truncate font-medium text-popover-foreground">
                  {selectedEvent.owner}
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <div className="text-muted-foreground">Verification</div>
                <div className="truncate font-medium text-pulse-green-foreground">
                  {selectedEvent.verification ?? selectedEvent.note ?? "Synced"}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                onClick={() => onOpenDetail?.(selectedEvent)}
                className="px-4 text-xs"
              >
                {openDetailLabel} ›
              </Button>
              {onSecondaryDetail && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onSecondaryDetail(selectedEvent)}
                  className="gap-1.5 px-3.5 text-xs"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{secondaryDetailLabel}</span>
                </Button>
              )}
              <button
                type="button"
                aria-label="Close inspector"
                onClick={() => setSelectedEventId(null)}
                className="hidden h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors duration-150 hover:text-foreground cursor-pointer @[64rem]:inline-flex"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Meta */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>
          {footerSummary ??
            `Showing ${resources.length} coordinators · ${events.length} scheduled blocks`}
        </span>
        <span>{footerHint}</span>
      </div>
    </div>
  );
}
