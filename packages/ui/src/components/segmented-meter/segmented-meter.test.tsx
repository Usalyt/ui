import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { SegmentedMeter } from "./segmented-meter";

describe("SegmentedMeter", () => {
  it("renders accessible Base UI meter role with label and value readout", () => {
    render(<SegmentedMeter value={75} max={100} segments={10} label="CPU LOAD" />);

    const meter = screen.getByRole("meter", { name: "CPU LOAD" });
    expect(meter).toBeInTheDocument();
    expect(meter).toHaveAttribute("aria-valuenow", "75");
    expect(meter).toHaveAttribute("aria-valuemin", "0");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("CPU LOAD")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
  });

  it("computes active segment counts across all variants and tones", () => {
    const variants = ["ticks", "dots", "blocks", "hatched"] as const;

    for (const variant of variants) {
      const { container, unmount } = render(
        <SegmentedMeter
          value={50}
          segments={12}
          variant={variant}
          tone="success"
          aria-label={`Meter ${variant}`}
        />,
      );

      const allSegments = container.querySelectorAll('[data-slot="segmented-meter-segment"]');
      const activeSegments = container.querySelectorAll(
        '[data-slot="segmented-meter-segment"][data-active="true"]',
      );
      expect(allSegments).toHaveLength(12);
      expect(activeSegments).toHaveLength(6);
      expect(container.querySelector('[data-slot="segmented-meter"]')).toHaveAttribute(
        "data-variant",
        variant,
      );
      unmount();
    }
  });

  it("clamps out-of-range values and supports custom value formatting", () => {
    const { container } = render(
      <SegmentedMeter
        value={140}
        min={0}
        max={100}
        segments={8}
        label="STORAGE"
        formatValue={(v, m) => `${Math.min(v, m)} / ${m} GB`}
      />,
    );

    const activeSegments = container.querySelectorAll(
      '[data-slot="segmented-meter-segment"][data-active="true"]',
    );
    expect(activeSegments).toHaveLength(8);
    expect(screen.getByText("100 / 100 GB")).toBeInTheDocument();
  });

  it("handles degenerate min === max range without fabricating a synthetic span", () => {
    const { container } = render(
      <SegmentedMeter value={50} min={50} max={50} segments={6} label="LOCKED" />,
    );

    const meter = screen.getByRole("meter", { name: "LOCKED" });
    expect(meter).toHaveAttribute("aria-valuemin", "50");
    expect(meter).toHaveAttribute("aria-valuemax", "50");
    expect(meter).toHaveAttribute("aria-valuenow", "50");
    expect(
      container.querySelectorAll('[data-slot="segmented-meter-segment"][data-active="true"]'),
    ).toHaveLength(0);
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("forwards ref to the root meter element", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<SegmentedMeter ref={ref} value={40} aria-label="Battery" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
