import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ScheduleTimelineBoard,
  type ScheduleEventItem,
  type ScheduleResource,
} from "./schedule-timeline-board";

const meta: Meta<typeof ScheduleTimelineBoard> = {
  title: "Blocks/ScheduleTimelineBoard",
  component: ScheduleTimelineBoard,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const SAMPLE_RESOURCES: ScheduleResource[] = [
  { id: "r1", name: "Marisol Quintanar", meta: "Lead · 7.5 h", initials: "MQ" },
  { id: "r2", name: "Abena Ofori", meta: "Senior · 4.5 h", initials: "AO" },
  { id: "r3", name: "Davi Monteiro", meta: "Design · 8.0 h", initials: "DM" },
  { id: "r4", name: "Noemi Castellano", meta: "QA · 6.0 h", initials: "NC" },
  { id: "r5", name: "Hana Morikawa", meta: "Systems · 4.5 h", initials: "HM" },
  { id: "r6", name: "Emil Haddad", meta: "Frontend · 8.0 h", initials: "EH" },
];

const SAMPLE_EVENTS: ScheduleEventItem[] = [
  {
    id: "e1",
    resourceId: "r1",
    title: "Checkout Audit",
    subtitle: "Web Portal · Core Flow",
    owner: "Marisol Quintanar",
    timeRange: "7:30 – 9:00",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "WCAG AA verified · 0 contrast errors",
  },
  {
    id: "e2",
    resourceId: "r1",
    title: "Token Sync Review",
    subtitle: "Design Review · Theme Studio",
    owner: "Marisol Quintanar",
    timeRange: "10:00 AM to 12:00 PM",
    startCol: 3,
    spanCols: 3,
    status: "completed",
    verification: "Verified · 77 items aligned",
  },
  {
    id: "e3",
    resourceId: "r1",
    title: "CLI Export",
    subtitle: "Preset · Linear Craft",
    owner: "Marisol Quintanar",
    timeRange: "2:30 – 4:30",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "Registry schema valid",
  },
  {
    id: "e4",
    resourceId: "r2",
    title: "Form States",
    subtitle: "Validation · Focus Ring",
    owner: "Abena Ofori",
    timeRange: "7:00 – 9:00",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "Keyboard trap verified",
  },
  {
    id: "e5",
    resourceId: "r2",
    title: "Docs Polish",
    subtitle: "Theme Studio · Palette Sheet",
    owner: "Abena Ofori",
    timeRange: "3:30 – 5:30",
    startCol: 8,
    spanCols: 3,
    status: "confirmed",
    verification: "Playwright snapshots clean",
  },
  {
    id: "e6",
    resourceId: "r3",
    title: "Sidebar Rail",
    subtitle: "Collapsed Icon Layout",
    owner: "Davi Monteiro",
    timeRange: "8:00 – 10:00",
    startCol: 1,
    spanCols: 2,
    status: "confirmed",
    verification: "Sidebar contract green",
  },
  {
    id: "e7",
    resourceId: "r3",
    title: "Density Scale",
    subtitle: "Tailwind v4 --spacing",
    owner: "Davi Monteiro",
    timeRange: "2:00 – 4:00",
    startCol: 7,
    spanCols: 2,
    status: "confirmed",
    verification: "90% / 100% / 110% tested",
  },
  {
    id: "e8",
    resourceId: "r4",
    title: "Dialog Guard",
    subtitle: "Base UI Focus Trap",
    owner: "Noemi Castellano",
    timeRange: "9:00 – 11:00",
    startCol: 2,
    spanCols: 2,
    status: "confirmed",
    verification: "Axe audit 0 violations",
  },
  {
    id: "e9",
    resourceId: "r5",
    title: "Release Pipeline",
    subtitle: "Live Release Check",
    owner: "Hana Morikawa",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 2,
    status: "in-progress",
    verification: "CI build green",
  },
  {
    id: "e10",
    resourceId: "r6",
    title: "Registry Diff",
    subtitle: "CLI Drift Check",
    owner: "Emil Haddad",
    timeRange: "11:00 – 1:00",
    startCol: 4,
    spanCols: 2,
    status: "attention",
    verification: "Needs review before tag",
  },
  {
    id: "e11",
    resourceId: "r6",
    title: "Staging Deploy",
    subtitle: "Production Preview",
    owner: "Emil Haddad",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 3,
    status: "in-progress",
    verification: "Live on staging",
  },
];

export const Default: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
      <ScheduleTimelineBoard
        resources={SAMPLE_RESOURCES}
        events={SAMPLE_EVENTS}
        onOpenDetail={() => {}}
        onSecondaryDetail={() => {}}
      />
    </div>
  ),
};

export const Unselected: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
      <ScheduleTimelineBoard
        resources={SAMPLE_RESOURCES.slice(0, 4)}
        events={SAMPLE_EVENTS.filter((e) =>
          ["r1", "r2", "r3", "r4"].includes(e.resourceId)
        )}
        defaultSelectedEventId={null}
      />
    </div>
  ),
};

export const Empty: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-4xl p-8 sm:p-12">
      <ScheduleTimelineBoard
        resources={[]}
        events={[]}
        onPrimaryAction={() => {}}
      />
    </div>
  ),
};
