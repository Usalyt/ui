import * as React from "react";
import {
  ScheduleTimelineBoard,
  type ScheduleEventItem,
  type ScheduleResource,
} from "@usalyt/ui";

const RESOURCES: ScheduleResource[] = [
  { id: "r1", name: "Marisol Quintanar", meta: "Lead · 7.5 h", initials: "MQ" },
  { id: "r2", name: "Abena Ofori", meta: "Senior · 4.5 h", initials: "AO" },
  { id: "r3", name: "Davi Monteiro", meta: "Design · 8.0 h", initials: "DM" },
  { id: "r4", name: "Hana Morikawa", meta: "Systems · 4.5 h", initials: "HM" },
];

const EVENTS: ScheduleEventItem[] = [
  {
    id: "e1",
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
    id: "e2",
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
    id: "e3",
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
    id: "e4",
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
    id: "e5",
    resourceId: "r4",
    owner: "Hana Morikawa",
    title: "Release Pipeline",
    subtitle: "Live Release Check",
    timeRange: "1:00 – 3:00",
    startCol: 6,
    spanCols: 2,
    status: "in-progress",
    verification: "CI build green",
  },
];

export function ScheduleTimelineBoardDemo() {
  return (
    <div className="w-full">
      <ScheduleTimelineBoard
        resources={RESOURCES}
        events={EVENTS}
        footerSummary="Showing 4 coordinators · 5 scheduled blocks"
      />
    </div>
  );
}
