import * as React from "react";
import {
  Bell,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  HelpCircle,
  LayoutGrid,
  Mail,
  MessageSquare,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import {
  AuthForm,
  Button,
  EvaluationSummaryReport,
  HeuristicFindingCard,
} from "@usalyt/ui";

type WorkspaceView = "schedule" | "audits" | "findings" | "auth";

interface ScheduleBlock {
  id: string;
  rowIndex: number;
  person: string;
  role: string;
  hours: string;
  title: string;
  subtitle: string;
  timeRange: string;
  startCol: number; // 0..11 across 7 AM .. 6 PM
  spanCols: number;
  status: "confirmed" | "in-progress" | "completed" | "missed";
  verification: string;
  note: string;
}

const ROWS = [
  { name: "Marisol Quintanar", meta: "Lead · 7.5 h", initials: "MQ" },
  { name: "Abena Ofori", meta: "Senior · 4.5 h", initials: "AO" },
  { name: "Davi Monteiro", meta: "Design · 8.0 h", initials: "DM" },
  { name: "Noemi Castellano", meta: "QA · 6.0 h", initials: "NC" },
  { name: "Hana Morikawa", meta: "Systems · 4.5 h", initials: "HM" },
  { name: "Emil Haddad", meta: "Frontend · 8.0 h", initials: "EH" },
];

const HOURS = [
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

const SCHEDULE_BLOCKS: ScheduleBlock[] = [
  {
    id: "b1",
    rowIndex: 0,
    person: "Marisol Quintanar",
    role: "Lead Designer",
    hours: "7.5 h",
    title: "Checkout Audit",
    subtitle: "Web Portal · Core Flow",
    timeRange: "7:30 – 9:00",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "WCAG AA verified · 0 contrast errors",
    note: "Ready for release sign-off",
  },
  {
    id: "b2",
    rowIndex: 0,
    person: "Marisol Quintanar",
    role: "Lead Designer",
    hours: "7.5 h",
    title: "Marguerite H.",
    subtitle: "Design Review · Token Sync",
    timeRange: "10:00 AM to 12:00 PM",
    startCol: 3,
    spanCols: 2,
    status: "completed",
    verification: "Verified · 75 components aligned",
    note: "Follow-up to review mobile sheet",
  },
  {
    id: "b3",
    rowIndex: 0,
    person: "Marisol Quintanar",
    role: "Lead Designer",
    hours: "7.5 h",
    title: "Token Export",
    subtitle: "CLI Preset · Linear",
    timeRange: "2:30 – 4:00",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "Registry schema validated",
    note: "Publish 0.0.2 candidate",
  },
  {
    id: "b4",
    rowIndex: 1,
    person: "Abena Ofori",
    role: "Senior UX",
    hours: "4.5 h",
    title: "Form States",
    subtitle: "Validation · Focus Ring",
    timeRange: "7:00 – 8:30",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "Keyboard navigation passed",
    note: "Check reduced motion transition",
  },
  {
    id: "b5",
    rowIndex: 1,
    person: "Abena Ofori",
    role: "Senior UX",
    hours: "4.5 h",
    title: "Docs Polish",
    subtitle: "Theme Studio · Palette",
    timeRange: "3:30 – 5:00",
    startCol: 8,
    spanCols: 2,
    status: "confirmed",
    verification: "Playwright snapshot clean",
    note: "Verify Spanish locale copy",
  },
  {
    id: "b6",
    rowIndex: 2,
    person: "Davi Monteiro",
    role: "Design Engineer",
    hours: "8.0 h",
    title: "Sidebar Rail",
    subtitle: "Collapsed Icon Layout",
    timeRange: "8:00 – 9:30",
    startCol: 1,
    spanCols: 2,
    status: "confirmed",
    verification: "Sidebar contract green",
    note: "Zero label clipping on icon mode",
  },
  {
    id: "b7",
    rowIndex: 2,
    person: "Davi Monteiro",
    role: "Design Engineer",
    hours: "8.0 h",
    title: "Density Scale",
    subtitle: "Tailwind v4 --spacing",
    timeRange: "2:00 – 3:30",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "90% / 100% / 110% tested",
    note: "Confirm compact table rows",
  },
  {
    id: "b8",
    rowIndex: 3,
    person: "Noemi Castellano",
    role: "A11y Engineer",
    hours: "6.0 h",
    title: "Dialog Trap",
    subtitle: "Base UI Focus Guard",
    timeRange: "8:30 – 10:00",
    startCol: 2,
    spanCols: 2,
    status: "confirmed",
    verification: "Axe audit 0 violations",
    note: "Verified across dark & light",
  },
  {
    id: "b9",
    rowIndex: 4,
    person: "Hana Morikawa",
    role: "Systems Architect",
    hours: "4.5 h",
    title: "Kermit Sync",
    subtitle: "Live Release Pipeline",
    timeRange: "1:00 – 2:30",
    startCol: 6,
    spanCols: 2,
    status: "in-progress",
    verification: "CI build running",
    note: "Linked versions 0.0.2 ready",
  },
  {
    id: "b10",
    rowIndex: 5,
    person: "Emil Haddad",
    role: "Frontend Engineer",
    hours: "8.0 h",
    title: "Registry Diff",
    subtitle: "CLI Drift Check",
    timeRange: "11:30 – 1:00",
    startCol: 4,
    spanCols: 2,
    status: "missed",
    verification: "Needs rebase on main",
    note: "Re-run isolated consumer check",
  },
  {
    id: "b11",
    rowIndex: 5,
    person: "Emil Haddad",
    role: "Frontend Engineer",
    hours: "8.0 h",
    title: "Walter Deploy",
    subtitle: "Production Preview",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 2,
    status: "in-progress",
    verification: "Live on staging",
    note: "Monitoring bundle metrics",
  },
];

const SAMPLE_HEURISTICS = [
  { id: "H1", name: "Visibility of system status", score: 75, findingCount: 3 },
  { id: "H2", name: "Match between system and real world", score: 90, findingCount: 1 },
  { id: "H3", name: "User control and freedom", score: 65, findingCount: 4 },
  { id: "H4", name: "Consistency and standards", score: 85, findingCount: 2 },
];

const SAMPLE_FINDING = {
  id: "finding-h1-01",
  heuristicId: "H1",
  heuristicTitle: "Visibility of System Status",
  severity: "CRITICAL" as const,
  rating: 4,
  selector: "button#complete-purchase.btn-primary",
  description:
    "The submit control provides no pending feedback while processing checkout requests, causing duplicate submissions.",
  createdAt: "2 Sep 2026",
  evaluatorName: "María R.",
};

export interface LiveWorkspaceShowcaseProps {
  scopedVars: Record<string, string>;
  previewMode: "dark" | "light";
  compact?: boolean;
}

export function LiveWorkspaceShowcase({
  scopedVars,
  previewMode,
  compact = false,
}: LiveWorkspaceShowcaseProps) {
  const [activeView, setActiveView] = React.useState<WorkspaceView>("schedule");
  const [selectedBlockId, setSelectedBlockId] = React.useState<string>("b2");
  const [rangeMode, setRangeMode] = React.useState<"day" | "week">("day");
  const [groupMode, setGroupMode] = React.useState<"reviewers" | "projects">("reviewers");

  const selectedBlock =
    SCHEDULE_BLOCKS.find((b) => b.id === selectedBlockId) ?? SCHEDULE_BLOCKS[1];

  return (
    <div
      data-theme={previewMode}
      style={scopedVars as React.CSSProperties}
      className={`${
        previewMode === "dark" ? "dark" : ""
      } rounded-2xl border border-border/70 p-3 sm:p-5 transition-colors duration-200`}
    >
      {/* Framed application shell (Visitly reference composition) */}
      <div
        className="flex min-h-[540px] w-full overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-(--shadow-xl)"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {/* Left Navigation Rail */}
        <aside className="hidden w-56 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex">
          <div className="space-y-5 p-4">
            {/* Brand switcher */}
            <div className="flex items-center gap-2.5 px-1">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
                U
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-sidebar-foreground">
                  Usalyt Studio
                </div>
                <div className="truncate text-[11px] text-muted-foreground">
                  Design Operations
                </div>
              </div>
            </div>

            {/* Search bar */}
            <div className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
              </span>
              <kbd className="rounded-xs border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </div>

            {/* Primary Nav */}
            <div className="space-y-1">
              <div className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">
                Operations
              </div>
              {[
                { id: "schedule" as const, label: "Schedule", icon: Calendar, badge: null },
                { id: "audits" as const, label: "Audit report", icon: ClipboardCheck, badge: null },
                { id: "findings" as const, label: "Findings", icon: FileText, badge: "4" },
                { id: "auth" as const, label: "Access", icon: ShieldCheck, badge: null },
              ].map((item) => {
                const Icon = item.icon;
                const active = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveView(item.id)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && (
                      <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-destructive px-1 font-mono text-[10px] font-semibold text-destructive-foreground tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Workspaces list */}
            {!compact && (
              <div className="space-y-1 border-t border-sidebar-border pt-4">
                <div className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">
                  Workspaces
                </div>
                {[
                  { name: "Core Primitives", count: 60 },
                  { name: "UI Blocks", count: 13 },
                  { name: "Theme Tokens", count: 22 },
                  { name: "CLI Presets", count: 5 },
                ].map((area) => (
                  <div
                    key={area.name}
                    className="flex items-center justify-between px-2.5 py-1.5 text-xs text-muted-foreground"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />
                      <span className="truncate">{area.name}</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums">
                      {area.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar footer */}
          <div className="space-y-3 border-t border-sidebar-border p-4">
            <div className="space-y-1 text-xs text-muted-foreground">
              <div className="flex items-center gap-2 px-1 py-1">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Documentation</span>
              </div>
              <div className="flex items-center gap-2 px-1 py-1">
                <Settings className="h-3.5 w-3.5" />
                <span>Token settings</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5 border-t border-sidebar-border pt-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[11px] font-semibold text-foreground">
                NR
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-sidebar-foreground">
                  Nizam R.
                </div>
                <div className="truncate text-[11px] text-muted-foreground">
                  Design coordinator
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Surface */}
        <div className="flex min-w-0 flex-1 flex-col bg-background">
          {/* Top Breadcrumb Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-5 py-3">
            <div className="flex items-center gap-2 text-xs">
              <LayoutGrid className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Operations</span>
              <span className="text-muted-foreground/50">›</span>
              <span className="font-medium text-foreground capitalize">
                {activeView === "schedule"
                  ? "Schedule"
                  : activeView === "audits"
                    ? "Audit report"
                    : activeView === "findings"
                      ? "Findings"
                      : "Access"}
              </span>
            </div>

            {/* Mobile view switcher */}
            <div className="flex items-center gap-1 md:hidden">
              {(["schedule", "audits", "findings", "auth"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setActiveView(v)}
                  className={`rounded-sm px-2 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                    activeView === v
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="hidden items-center gap-2.5 sm:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-pulse-green-foreground" />
                MON, OCT 5 · 1:38 PM
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                <Bell className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Workspace Body */}
          {activeView === "schedule" ? (
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              {/* Workspace Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                <div>
                  <h3 className="m-0 text-lg font-semibold tracking-tight text-foreground">
                    Schedule
                  </h3>
                  <p className="m-0 mt-0.5 text-xs text-muted-foreground tabular-nums">
                    Monday, Oct 5 · 48 reviews · 14 coordinators active
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Date stepper */}
                  <div className="inline-flex items-center rounded-md border border-border bg-card text-xs">
                    <span className="px-2 py-1.5 text-muted-foreground">
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </span>
                    <span className="border-x border-border px-2.5 py-1.5 font-medium text-foreground">
                      Today
                    </span>
                    <span className="px-2 py-1.5 text-muted-foreground">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  {/* Day / Week segmented control */}
                  <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 text-xs">
                    {(["day", "week"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setRangeMode(m)}
                        className={`rounded-sm px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer ${
                          rangeMode === m
                            ? "bg-card text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  {/* Reviewers / Projects segmented control */}
                  <div className="hidden rounded-md border border-border bg-secondary p-0.5 text-xs lg:inline-flex">
                    {(["reviewers", "projects"] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGroupMode(g)}
                        className={`rounded-sm px-2.5 py-1 font-medium capitalize transition-colors cursor-pointer ${
                          groupMode === g
                            ? "bg-card text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>

                  <span className="hidden items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground xl:inline-flex">
                    <SlidersHorizontal className="h-3 w-3" />
                    <span>All areas</span>
                  </span>

                  {/* Single bold primary CTA */}
                  <Button size="sm" className="gap-1.5 text-xs">
                    <Plus className="h-3.5 w-3.5" />
                    <span>New review</span>
                  </Button>
                </div>
              </div>

              {/* Coverage confirmation + status legend */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-pulse-green/30 bg-pulse-green/10 px-3.5 py-2 text-xs">
                <span className="flex items-center gap-2 font-medium text-pulse-green-foreground">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  <span>All covered · 48 of 48 reviews assigned</span>
                </span>
                <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-xs bg-secondary border border-border" />
                    Confirmed
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-xs bg-primary" />
                    In progress
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-xs border border-coral-red/50 bg-coral-red/15" />
                    Needs attention
                  </span>
                </div>
              </div>

              {/* Interactive Timeline Grid + Floating Detail Popover */}
              <div className="relative flex-1 overflow-x-auto rounded-lg border border-border bg-card">
                <div className="min-w-[680px]">
                  {/* Time Header */}
                  <div className="grid grid-cols-[172px_repeat(12,minmax(0,1fr))] border-b border-border bg-secondary/40 text-[10px] font-mono text-muted-foreground">
                    <div className="border-r border-border px-3 py-2 font-medium">
                      {groupMode === "reviewers" ? "COORDINATOR" : "PROJECT"}
                    </div>
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className="relative border-r border-border/40 px-1.5 py-2 text-center last:border-r-0"
                      >
                        {hour === "1 PM" ? (
                          <span className="rounded-xs bg-primary px-1.5 py-0.5 font-semibold text-primary-foreground">
                            1:38
                          </span>
                        ) : (
                          hour
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Timeline Rows */}
                  <div className="relative divide-y divide-border/70">
                    {/* Vertical live time hairline at 1 PM col */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-0 top-0 z-10 w-px bg-primary/60"
                      style={{ left: "calc(172px + (100% - 172px) * 6.5 / 12)" }}
                    />

                    {ROWS.map((row, rowIndex) => {
                      const rowBlocks = SCHEDULE_BLOCKS.filter(
                        (b) => b.rowIndex === rowIndex
                      );
                      return (
                        <div
                          key={row.name}
                          className="grid grid-cols-[172px_repeat(12,minmax(0,1fr))] items-center"
                        >
                          <div className="flex items-center gap-2.5 border-r border-border px-3 py-3">
                            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[10px] font-semibold text-foreground">
                              {row.initials}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate text-xs font-medium text-foreground">
                                {row.name}
                              </div>
                              <div className="truncate text-[10px] text-muted-foreground tabular-nums">
                                {row.meta}
                              </div>
                            </div>
                          </div>

                          <div className="relative col-span-12 grid grid-cols-12 px-1 py-2">
                            {rowBlocks.map((block) => {
                              const isSelected = block.id === selectedBlock.id;
                              const styleTone =
                                block.status === "in-progress"
                                  ? "bg-primary text-primary-foreground border-primary"
                                  : block.status === "missed"
                                    ? "border-dashed border-coral-red/50 bg-coral-red/10 text-coral-red-foreground"
                                    : block.status === "completed"
                                      ? "border-foreground/40 bg-secondary text-foreground"
                                      : "border-border bg-secondary/70 text-foreground hover:border-hairline-strong";
                              return (
                                <button
                                  key={block.id}
                                  type="button"
                                  onClick={() => setSelectedBlockId(block.id)}
                                  style={{
                                    gridColumn: `${block.startCol + 1} / span ${block.spanCols}`,
                                  }}
                                  className={`mx-0.5 flex flex-col rounded-md border px-2 py-1.5 text-left transition-colors cursor-pointer ${styleTone} ${
                                    isSelected ? "ring-2 ring-ring ring-offset-1 ring-offset-card" : ""
                                  }`}
                                >
                                  <span className="truncate text-[11px] font-medium leading-tight">
                                    {block.title}
                                  </span>
                                  <span className="truncate font-mono text-[10px] opacity-80 tabular-nums">
                                    {block.timeRange.split(" to ")[0]}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}

                    {/* Floating Detail Popover Card (anchored cleanly over the grid, Visitly-style) */}
                    <div className="z-20 border-t border-border bg-popover p-4 text-popover-foreground shadow-(--shadow-xl) sm:absolute sm:left-[38%] sm:top-[22%] sm:w-72 sm:rounded-lg sm:border">
                      <div className="flex items-start justify-between gap-2 pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-xs font-semibold text-foreground">
                            {selectedBlock.title.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold text-popover-foreground">
                              {selectedBlock.title}
                            </div>
                            <div className="truncate text-[11px] text-muted-foreground">
                              {selectedBlock.subtitle}
                            </div>
                          </div>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 text-[10px] font-medium text-foreground capitalize">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {selectedBlock.status.replace("-", " ")}
                        </span>
                      </div>

                      <div className="space-y-2 border-y border-border/70 py-2.5 text-[11px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Time</span>
                          <span className="font-medium text-popover-foreground tabular-nums">
                            {selectedBlock.timeRange}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Owner</span>
                          <span className="font-medium text-popover-foreground">
                            {selectedBlock.person}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Check</span>
                          <span className="truncate text-pulse-green-foreground">
                            {selectedBlock.verification}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Note</span>
                          <span className="truncate text-muted-foreground">
                            {selectedBlock.note}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          size="sm"
                          onClick={() => setActiveView("audits")}
                          className="h-8 flex-1 text-xs"
                        >
                          Open audit ›
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActiveView("findings")}
                          className="h-8 gap-1.5 px-3 text-xs"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Finding</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Footer */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
                <span>SHOWING 6 OF 14 COORDINATORS</span>
                <span>CLICK ANY SCHEDULE BLOCK TO INSPECT LIVE POPOVER</span>
              </div>
            </div>
          ) : activeView === "audits" ? (
            <div className="p-5 sm:p-6">
              <EvaluationSummaryReport
                title="Checkout Flow Usability Audit"
                projectName="E-Commerce Web Portal"
                overallScore={78}
                criticalCount={4}
                mediumCount={6}
                goodCount={12}
                heuristics={SAMPLE_HEURISTICS}
              />
            </div>
          ) : activeView === "findings" ? (
            <div className="mx-auto w-full max-w-lg p-6">
              <HeuristicFindingCard finding={SAMPLE_FINDING} />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-md p-6">
              <AuthForm />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
