import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ScheduleTimelineBoard,
  type ScheduleEventItem,
  type ScheduleResource,
} from "./schedule-timeline-board";

const RESOURCES: ScheduleResource[] = [
  { id: "r1", name: "Marisol Quintanar", meta: "Lead · 7.5 h", initials: "MQ" },
  { id: "r2", name: "Abena Ofori", meta: "Senior · 4.5 h", initials: "AO" },
];

const EVENTS: ScheduleEventItem[] = [
  {
    id: "e1",
    resourceId: "r1",
    title: "Checkout Audit",
    subtitle: "Web Portal",
    owner: "Marisol Quintanar",
    timeRange: "7:30 – 9:00",
    startCol: 0,
    spanCols: 2,
    status: "confirmed",
    verification: "WCAG AA verified",
  },
  {
    id: "e2",
    resourceId: "r2",
    title: "Token Sync Review",
    subtitle: "Theme Studio",
    owner: "Abena Ofori",
    timeRange: "10:00 – 12:00",
    startCol: 3,
    spanCols: 2,
    status: "in-progress",
    verification: "77 items aligned",
  },
];

describe("ScheduleTimelineBoard", () => {
  it("renders resources, schedule blocks, and updates the inspector on selection", () => {
    const onOpenDetail = vi.fn();
    render(
      <ScheduleTimelineBoard
        resources={RESOURCES}
        events={EVENTS}
        onOpenDetail={onOpenDetail}
      />
    );

    expect(screen.getByText("Marisol Quintanar")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Token Sync Review/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Checkout Audit/i }));
    expect(screen.getByRole("region", { name: /Checkout Audit/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Open audit/i }));
    expect(onOpenDetail).toHaveBeenCalledWith(EVENTS[0]);
  });

  it("renders an explicit empty state when no resources are provided", () => {
    render(<ScheduleTimelineBoard resources={[]} events={[]} />);
    expect(screen.getByText(/No scheduled coordinators yet/i)).toBeInTheDocument();
  });
});
