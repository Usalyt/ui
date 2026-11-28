import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  EvaluationSummaryReport,
  type HeuristicScoreItem,
} from "./evaluation-summary-report";

const sampleHeuristics: HeuristicScoreItem[] = [
  { id: "H1", name: "Visibility of system status", score: 80, findingCount: 2 },
  {
    id: "H2",
    name: "Match between system and real world",
    score: 95,
    findingCount: 1,
  },
  { id: "H3", name: "User control and freedom", score: 65, findingCount: 4 },
];

describe("EvaluationSummaryReport Block", () => {
  it("uses Usalyt Check for the default evaluation name and footer", () => {
    render(<EvaluationSummaryReport />);

    expect(screen.getByText("Usalyt Check Project")).toBeInTheDocument();
    expect(screen.getByText("Generated with Usalyt Check")).toBeInTheDocument();
  });

  it("renders report title, metrics, pluralized findings, and heuristic scores", () => {
    render(
      <EvaluationSummaryReport
        title="Sprint 4 Audit"
        projectName="Checkout Flow"
        overallScore={88}
        criticalCount={2}
        mediumCount={4}
        goodCount={10}
        heuristics={sampleHeuristics}
      />
    );

    expect(screen.getByText("Sprint 4 Audit")).toBeInTheDocument();
    expect(screen.getByText("Checkout Flow")).toBeInTheDocument();
    expect(screen.getByText("88")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("Visibility of system status")).toBeInTheDocument();
    expect(screen.getByText("1 finding")).toBeInTheDocument();
    expect(screen.getByText("2 findings")).toBeInTheDocument();
    expect(screen.getByText("80%")).toBeInTheDocument();
  });

  it("renders segmented semantic score meters with accessible progress values", () => {
    render(
      <EvaluationSummaryReport
        overallScore={78}
        heuristics={sampleHeuristics}
      />
    );

    const bars = screen.getAllByRole("progressbar");
    expect(bars).toHaveLength(4);
    expect(bars[0]).toHaveAttribute("aria-valuenow", "78");
    expect(bars[1]).toHaveAttribute("aria-valuenow", "80");
    expect(bars[2]).toHaveAttribute("aria-valuenow", "95");
    expect(bars[3]).toHaveAttribute("aria-valuenow", "65");

    // 78 -> primary lavender-blue, 80+ -> pulse-green-foreground, <70 -> amber-signal-foreground
    expect(bars[0].querySelector(".bg-primary")).toBeInTheDocument();
    expect(bars[1].querySelector(".bg-pulse-green-foreground")).toBeInTheDocument();
    expect(bars[3].querySelector(".bg-amber-signal-foreground")).toBeInTheDocument();
    expect(screen.getByText("78")).toBeInTheDocument();
  });

  it("calls onExportPdf when export button is clicked", async () => {
    const user = userEvent.setup();
    const handleExport = vi.fn();

    render(<EvaluationSummaryReport onExportPdf={handleExport} />);

    const exportBtn = screen.getByRole("button", { name: /export pdf/i });
    await user.click(exportBtn);

    expect(handleExport).toHaveBeenCalledOnce();
  });
});
