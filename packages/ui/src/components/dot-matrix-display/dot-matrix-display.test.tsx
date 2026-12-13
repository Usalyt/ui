import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DotMatrixDisplay } from "./dot-matrix-display";

describe("DotMatrixDisplay", () => {
  it("renders accessible sr-only readout alongside aria-hidden SVG matrix", () => {
    const { container } = render(<DotMatrixDisplay value="14:28" />);

    expect(screen.getByText("14:28")).toHaveClass("sr-only");
    const svg = container.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg?.querySelectorAll("circle").length).toBeGreaterThan(0);
  });

  it("supports square dots, symbols, uppercase letters, and custom label", () => {
    const { container } = render(
      <DotMatrixDisplay value="cpu +98.4% -1/2" dotShape="square" label="CPU load 98.4 percent" />,
    );

    expect(screen.getByText("CPU load 98.4 percent")).toHaveClass("sr-only");
    const svg = container.querySelector("svg");
    expect(svg?.querySelectorAll("rect").length).toBeGreaterThan(0);
    expect(svg?.querySelectorAll("circle").length).toBe(0);
  });

  it("renders all preset mini-glyphs", () => {
    const presets = ["pulse", "signal", "arrow-up", "arrow-down", "battery", "clock"] as const;

    for (const preset of presets) {
      const { container, unmount } = render(<DotMatrixDisplay glyph={preset} />);
      expect(screen.getByText(preset)).toHaveClass("sr-only");
      const activeDots = container.querySelectorAll('[data-dot-active="true"]');
      expect(activeDots.length).toBeGreaterThan(0);
      unmount();
    }
  });

  it("applies reduced-motion-safe wave animation classes when wave is enabled", () => {
    const { container } = render(<DotMatrixDisplay value="OK" wave />);
    const activeDots = container.querySelectorAll('[data-dot-active="true"]');
    expect(activeDots.length).toBeGreaterThan(0);
    const firstActive = activeDots[0];
    expect(firstActive?.getAttribute("class")).toContain("[transform-box:fill-box]");
    expect(firstActive?.getAttribute("class")).toContain("origin-center");
    expect(firstActive?.getAttribute("class")).toContain("animate-dot-wave");
    expect(firstActive?.getAttribute("class")).toContain("motion-reduce:animate-none");
  });

  it("handles empty strings and unsupported characters gracefully", () => {
    const { container, rerender } = render(<DotMatrixDisplay value="" />);
    expect(container.querySelector("svg")).toBeInTheDocument();
    expect(container.querySelectorAll('[data-dot-active="true"]')).toHaveLength(0);

    rerender(<DotMatrixDisplay value="@" />);
    expect(screen.getByText("@")).toHaveClass("sr-only");
    expect(container.querySelectorAll('[data-dot-active="true"]').length).toBeGreaterThan(0);
  });

  it("forwards ref to the outer span container", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<DotMatrixDisplay ref={ref} value="42" />);
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });
});
