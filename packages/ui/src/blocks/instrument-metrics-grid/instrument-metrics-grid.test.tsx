import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InstrumentMetricsGrid } from "./instrument-metrics-grid";

describe("InstrumentMetricsGrid", () => {
  it("renders all four Graphite telemetry instruments with accessible labels", () => {
    render(<InstrumentMetricsGrid tickValue={71} dotValue={82} />);

    expect(screen.getByText("71%")).toBeInTheDocument();
    expect(screen.getByText("82%")).toBeInTheDocument();
    expect(screen.getByText("Radial repeat")).toBeInTheDocument();
    expect(screen.getByText("Latency curve")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Coverage index: 71%/i })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Pattern integrity: 82%/i })).toBeInTheDocument();
  });
});
