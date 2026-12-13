import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "./meter";

describe("Meter Primitive Component", () => {
  it("renders accessible meter with label, formatted value, and proportional indicator", () => {
    render(
      <Meter value={64} min={0} max={100}>
        <div className="flex items-center justify-between">
          <MeterLabel>Storage Used</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>,
    );

    const meter = screen.getByRole("meter", { name: "Storage Used" });
    expect(meter).toBeInTheDocument();
    expect(meter).toHaveAttribute("aria-valuenow", "64");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("64%")).toBeInTheDocument();

    const indicator = meter.querySelector('[data-slot="meter-indicator"]');
    expect(indicator).toHaveStyle({ width: "64%" });
  });

  it("supports custom MeterValue formatter and custom min/max range", () => {
    render(
      <Meter value={150} min={100} max={200}>
        <MeterLabel>Thermal Load</MeterLabel>
        <MeterValue>{(_formatted, raw) => `${raw} °C`}</MeterValue>
        <MeterTrack size="lg">
          <MeterIndicator variant="warning" />
        </MeterTrack>
      </Meter>,
    );

    const meter = screen.getByRole("meter", { name: "Thermal Load" });
    expect(screen.getByText("150 °C")).toBeInTheDocument();
    const indicator = meter.querySelector('[data-slot="meter-indicator"]');
    expect(indicator).toHaveStyle({ width: "50%" });
    expect(indicator).toHaveClass("bg-amber-signal-foreground");
  });

  it("forwards refs and merges custom classNames on all parts", () => {
    const rootRef = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLSpanElement>();
    const valueRef = createRef<HTMLSpanElement>();
    const trackRef = createRef<HTMLDivElement>();
    const indicatorRef = createRef<HTMLDivElement>();

    render(
      <Meter ref={rootRef} value={40} className="custom-meter">
        <MeterLabel ref={labelRef} className="custom-label">
          Battery
        </MeterLabel>
        <MeterValue ref={valueRef} className="custom-value" />
        <MeterTrack ref={trackRef} className="custom-track" size="sm">
          <MeterIndicator ref={indicatorRef} className="custom-indicator" variant="success" />
        </MeterTrack>
      </Meter>,
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(rootRef.current).toHaveClass("custom-meter");
    expect(labelRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(labelRef.current).toHaveClass("custom-label");
    expect(valueRef.current).toBeInstanceOf(HTMLSpanElement);
    expect(valueRef.current).toHaveClass("custom-value");
    expect(trackRef.current).toBeInstanceOf(HTMLDivElement);
    expect(trackRef.current).toHaveClass("custom-track", "h-1.5");
    expect(indicatorRef.current).toBeInstanceOf(HTMLDivElement);
    expect(indicatorRef.current).toHaveClass("custom-indicator", "bg-pulse-green-foreground");
  });

  it("supports function className callbacks on all Meter parts", () => {
    const rootRef = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLSpanElement>();
    const valueRef = createRef<HTMLSpanElement>();
    const trackRef = createRef<HTMLDivElement>();
    const indicatorRef = createRef<HTMLDivElement>();

    render(
      <Meter ref={rootRef} value={75} className={() => "fn-meter-root"}>
        <MeterLabel ref={labelRef} className={() => "fn-meter-label"}>
          Memory
        </MeterLabel>
        <MeterValue ref={valueRef} className={() => "fn-meter-value"} />
        <MeterTrack ref={trackRef} size="lg" className={() => "fn-meter-track"}>
          <MeterIndicator
            ref={indicatorRef}
            variant="warning"
            className={() => "fn-meter-indicator"}
          />
        </MeterTrack>
      </Meter>,
    );

    expect(rootRef.current).toHaveClass("fn-meter-root");
    expect(labelRef.current).toHaveClass("fn-meter-label");
    expect(valueRef.current).toHaveClass("fn-meter-value");
    expect(trackRef.current).toHaveClass("fn-meter-track", "h-4");
    expect(indicatorRef.current).toHaveClass("fn-meter-indicator", "bg-amber-signal-foreground");
  });
});
