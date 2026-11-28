import * as React from "react";
import {
  Bell,
  Calendar,
  ClipboardCheck,
  FileText,
  HelpCircle,
  LayoutGrid,
  Mail,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";
import {
  AuthForm,
  EvaluationSummaryReport,
  HeuristicFindingCard,
  ScheduleTimelineBoard,
  type ScheduleEventItem,
  type ScheduleResource,
} from "@usalyt/ui";

type WorkspaceView = "schedule" | "audits" | "findings" | "auth";

const RESOURCES: ScheduleResource[] = [
  { id: "r1", name: "Marisol Quintanar", meta: "Lead · 7.5 h", initials: "MQ" },
  { id: "r2", name: "Abena Ofori", meta: "Senior · 4.5 h", initials: "AO" },
  { id: "r3", name: "Davi Monteiro", meta: "Design · 8.0 h", initials: "DM" },
  { id: "r4", name: "Noemi Castellano", meta: "QA · 6.0 h", initials: "NC" },
  { id: "r5", name: "Hana Morikawa", meta: "Systems · 4.5 h", initials: "HM" },
  { id: "r6", name: "Emil Haddad", meta: "Frontend · 8.0 h", initials: "EH" },
];

const EVENTS: ScheduleEventItem[] = [
  {
    id: "b1",
    resourceId: "r1",
    owner: "Marisol Quintanar",
    title: "Checkout Audit",
    subtitle: "Web Portal · Core Flow",
    timeRange: "7:30 – 9:30",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "WCAG AA verified · 0 contrast errors",
  },
  {
    id: "b2",
    resourceId: "r1",
    owner: "Marisol Quintanar",
    title: "Token Sync Review",
    subtitle: "Design Review · Theme Studio",
    timeRange: "10:00 AM to 12:00 PM",
    startCol: 3,
    spanCols: 3,
    status: "completed",
    verification: "Verified · 77 items aligned",
  },
  {
    id: "b3",
    resourceId: "r1",
    owner: "Marisol Quintanar",
    title: "CLI Export",
    subtitle: "Preset · Linear Craft",
    timeRange: "2:30 – 4:30",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "Registry schema validated",
  },
  {
    id: "b4",
    resourceId: "r2",
    owner: "Abena Ofori",
    title: "Form States",
    subtitle: "Validation · Focus Ring",
    timeRange: "7:00 – 9:00",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "Keyboard navigation passed",
  },
  {
    id: "b5",
    resourceId: "r2",
    owner: "Abena Ofori",
    title: "Docs Polish",
    subtitle: "Theme Studio · Palette",
    timeRange: "3:30 – 5:30",
    startCol: 8,
    spanCols: 3,
    status: "confirmed",
    verification: "Playwright snapshot clean",
  },
  {
    id: "b6",
    resourceId: "r3",
    owner: "Davi Monteiro",
    title: "Sidebar Rail",
    subtitle: "Collapsed Icon Layout",
    timeRange: "8:00 – 10:00",
    startCol: 1,
    spanCols: 2,
    status: "confirmed",
    verification: "Sidebar contract green",
  },
  {
    id: "b7",
    resourceId: "r3",
    owner: "Davi Monteiro",
    title: "Density Scale",
    subtitle: "Tailwind v4 --spacing",
    timeRange: "2:00 – 4:00",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "90% / 100% / 110% tested",
  },
  {
    id: "b8",
    resourceId: "r4",
    owner: "Noemi Castellano",
    title: "Dialog Guard",
    subtitle: "Base UI Focus Trap",
    timeRange: "9:00 – 11:00",
    startCol: 2,
    spanCols: 2,
    status: "confirmed",
    verification: "Axe audit 0 violations",
  },
  {
    id: "b9",
    resourceId: "r5",
    owner: "Hana Morikawa",
    title: "Release Pipeline",
    subtitle: "Live Release Check",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 2,
    status: "in-progress",
    verification: "CI build green",
  },
  {
    id: "b10",
    resourceId: "r6",
    owner: "Emil Haddad",
    title: "Registry Diff",
    subtitle: "CLI Drift Check",
    timeRange: "11:00 – 1:00",
    startCol: 4,
    spanCols: 2,
    status: "attention",
    verification: "Needs rebase on main",
  },
  {
    id: "b11",
    resourceId: "r6",
    owner: "Emil Haddad",
    title: "Staging Deploy",
    subtitle: "Production Preview",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 3,
    status: "in-progress",
    verification: "Live on staging",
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

  return (
    <div
      data-theme={previewMode}
      style={scopedVars as React.CSSProperties}
      className={`${
        previewMode === "dark" ? "dark" : ""
      } rounded-2xl border border-border/70 p-4 sm:p-6 lg:p-8 transition-colors duration-200`}
    >
      {/* Framed application shell with generous breathing room */}
      <div
        className="flex min-h-[620px] w-full overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-(--shadow-xl)"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {/* Left Navigation Rail */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:flex">
          <div className="flex flex-col gap-7 p-6">
            {/* Brand switcher */}
            <div className="flex items-center gap-3 px-1">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">
                U
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <div className="truncate text-sm font-semibold text-sidebar-foreground">
                  Usalyt Studio
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  Design Operations
                </div>
              </div>
            </div>

            {/* Search bar */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-2.5">
                <Search className="h-3.5 w-3.5" />
                <span>Search</span>
              </span>
              <kbd className="rounded-xs border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </div>

            {/* Primary Nav */}
            <div className="flex flex-col gap-2.5">
              <div className="px-2.5 text-xs font-medium text-muted-foreground">
                Operations
              </div>
              <div className="flex flex-col gap-1">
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
                      className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                        active
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-sm bg-destructive px-1.5 font-mono text-[10px] font-semibold text-destructive-foreground tabular-nums">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Workspaces list */}
            {!compact && (
              <div className="flex flex-col gap-2.5 border-t border-sidebar-border pt-6">
                <div className="px-2.5 text-xs font-medium text-muted-foreground">
                  Workspaces
                </div>
                <div className="flex flex-col gap-1">
                  {[
                    { name: "Core Primitives", count: 60 },
                    { name: "UI Blocks", count: 15 },
                    { name: "Theme Tokens", count: 22 },
                    { name: "CLI Presets", count: 5 },
                  ].map((area) => (
                    <div
                      key={area.name}
                      className="flex items-center justify-between px-2.5 py-2 text-xs text-muted-foreground"
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/60" />
                        <span className="truncate">{area.name}</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums">
                        {area.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar footer */}
          <div className="flex flex-col gap-4 border-t border-sidebar-border p-6">
            <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-2.5 px-1.5 py-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Documentation</span>
              </div>
              <div className="flex items-center gap-2.5 px-1.5 py-1.5">
                <Settings className="h-3.5 w-3.5" />
                <span>Token settings</span>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-sidebar-border pt-4">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-[11px] font-semibold text-foreground">
                NR
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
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
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-6 py-4 sm:px-8">
            <div className="flex items-center gap-2.5 text-xs">
              <LayoutGrid className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">Operations</span>
              <span className="text-muted-foreground/50">›</span>
              <span className="font-medium text-foreground">
                {activeView === "schedule"
                  ? "Schedule"
                  : activeView === "audits"
                    ? "Audit report"
                    : activeView === "findings"
                      ? "Findings"
                      : "Access"}
              </span>
            </div>

            {/* Mobile & tablet view switcher */}
            <div className="flex flex-wrap items-center gap-1.5 lg:hidden">
              {(["schedule", "audits", "findings", "auth"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setActiveView(v)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors duration-150 ${
                    activeView === v
                      ? "bg-accent text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            <div className="hidden items-center gap-3 sm:flex">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-pulse-green-foreground" />
                Mon, Oct 5 · 1:38 PM
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
              </span>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
                <Bell className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Workspace Body — generous padding so blocks breathe */}
          {activeView === "schedule" ? (
            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <ScheduleTimelineBoard
                resources={RESOURCES}
                events={EVENTS}
                onOpenDetail={() => setActiveView("audits")}
                onSecondaryDetail={() => setActiveView("findings")}
                footerSummary="Showing 6 of 14 coordinators · 11 scheduled blocks"
              />
            </div>
          ) : activeView === "audits" ? (
            <div className="p-6 sm:p-8 lg:p-10">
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
            <div className="mx-auto w-full max-w-xl p-8 sm:p-12">
              <HeuristicFindingCard finding={SAMPLE_FINDING} />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-md p-8 sm:p-12">
              <AuthForm />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
