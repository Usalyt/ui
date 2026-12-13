import * as React from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NothingWidgetDashboard } from "./nothing-widget-dashboard";

describe("NothingWidgetDashboard", () => {
  it("renders dot-matrix uptime, segmented meters, rotary dial, sparkline, and hardware deck", () => {
    const { container } = render(
      <NothingWidgetDashboard clockValue="11:45" cpuLoad={68} memoryLoad={74} initialGain={55} />,
    );

    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.className).toContain("@container");

    // Dot-matrix clock readout (sr-only)
    expect(screen.getByText("11:45")).toHaveClass("sr-only");
    // Segmented meters
    expect(screen.getByRole("meter", { name: /CPU LOAD/i })).toHaveAttribute("aria-valuenow", "68");
    expect(screen.getByRole("meter", { name: /MEMORY BUS/i })).toHaveAttribute(
      "aria-valuenow",
      "74",
    );
    // Rotary dial
    expect(screen.getByRole("slider", { name: /Precision Gain/i })).toHaveAttribute(
      "aria-valuenow",
      "55",
    );
    // Telemetry sparkline
    expect(screen.getByRole("img", { name: /Telemetry throughput/i })).toBeInTheDocument();
  });

  it("interactively updates rotary dial gain and hardware deck switch states", () => {
    render(<NothingWidgetDashboard initialGain={50} />);

    const dial = screen.getByRole("slider", { name: /Precision Gain/i });
    fireEvent.keyDown(dial, { key: "ArrowUp" });
    expect(dial).toHaveAttribute("aria-valuenow", "51");

    const telemetrySwitch = screen.getByRole("switch", { name: /Live Telemetry/i });
    expect(telemetrySwitch).toHaveAttribute("aria-checked", "true");
    fireEvent.click(telemetrySwitch);
    expect(telemetrySwitch).toHaveAttribute("aria-checked", "false");
  });
});
