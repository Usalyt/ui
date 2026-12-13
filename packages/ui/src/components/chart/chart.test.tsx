import React, { createRef } from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  BarChart,
  ChartContainer,
  ChartEmptyState,
  ChartLegend,
  RadialGauge,
  Sparkline,
} from "./chart";

describe("Chart Component", () => {
  it("renders container with role='img' and legend items", () => {
    const legendItems = [
      { label: "Revenue", color: "#10b981" },
      { label: "Expenses", color: "#ef4444" },
    ];

    render(
      <ChartContainer title="Quarterly Financials" description="Q1-Q4 breakdown">
        <svg height="100" width="100">
          <circle cx="50" cy="50" r="40" fill="green" />
        </svg>
        <ChartLegend items={legendItems} />
      </ChartContainer>,
    );

    expect(screen.getByRole("img", { name: "Quarterly Financials" })).toBeInTheDocument();
    expect(screen.getByText("Q1-Q4 breakdown")).toBeInTheDocument();
    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("Expenses")).toBeInTheDocument();
  });

  it("renders ChartEmptyState message when no data is present", () => {
    render(<ChartEmptyState message="No sales data found for this range" />);
    expect(screen.getByText("No sales data found for this range")).toBeInTheDocument();
  });

  it("applies custom className to ChartContainer root", () => {
    const { container } = render(
      <ChartContainer className="my-custom-chart p-8">
        <div>Chart Mock</div>
      </ChartContainer>,
    );

    const el = container.firstChild as HTMLElement;
    expect(el).toHaveClass("my-custom-chart");
    expect(el).toHaveClass("p-8");
  });

  it("renders color swatch for each legend item", () => {
    const items = [{ label: "Active", color: "#3b82f6" }];
    const { container } = render(<ChartLegend items={items} />);

    const swatch = container.querySelector('span[aria-hidden="true"]');
    expect(swatch).toBeInTheDocument();
    expect(swatch).toHaveStyle("background-color: #3b82f6");
  });

  it("forwards ref to ChartContainer and ChartLegend elements", () => {
    const containerRef = createRef<HTMLDivElement>();
    const legendRef = createRef<HTMLDivElement>();

    render(
      <ChartContainer ref={containerRef} title="Ref Chart">
        <ChartLegend ref={legendRef} items={[{ label: "Val", color: "#000" }]} />
      </ChartContainer>,
    );

    expect(containerRef.current).toBeInstanceOf(HTMLDivElement);
    expect(legendRef.current).toBeInstanceOf(HTMLDivElement);
  });
});

describe("Sparkline", () => {
  it("renders accessible SVG sparkline with area fill and end dot", () => {
    const svgRef = createRef<SVGSVGElement>();
    const { container } = render(
      <Sparkline
        ref={svgRef}
        data={[12, 28, 22, 44, 39, 58]}
        height={64}
        showArea
        showEndDot
        label="Request throughput"
      />,
    );

    const img = screen.getByRole("img", { name: "Request throughput" });
    expect(img).toBeInTheDocument();
    expect(svgRef.current).toBeInstanceOf(SVGSVGElement);
    expect(container.querySelector('[data-slot="sparkline-line"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="sparkline-area"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="sparkline-end-dot"]')).toBeInTheDocument();
  });

  it("handles empty and single-point datasets without invalid SVG coordinates", () => {
    const { container, rerender } = render(<Sparkline data={[]} label="Empty sparkline" />);
    expect(screen.getByRole("img", { name: "Empty sparkline" })).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("NaN");

    rerender(<Sparkline data={[50]} label="Single point" />);
    expect(container.innerHTML).not.toContain("NaN");
    expect(container.querySelector('[data-slot="sparkline-end-dot"]')).toBeInTheDocument();

    rerender(<Sparkline data={[5, 5, 5]} label="Flat series" />);
    expect(container.innerHTML).not.toContain("NaN");
    expect(container.querySelector('[data-slot="sparkline-line"]')).toBeInTheDocument();
  });
});

describe("BarChart", () => {
  it("renders SVG bars, optional labels, optional values, and highlight state", () => {
    const data = [
      { label: "Mon", value: 24 },
      { label: "Tue", value: 52, highlight: true },
      { label: "Wed", value: 38 },
    ];
    const { container } = render(
      <BarChart data={data} height={160} showLabels showValues label="Weekly deploys" />,
    );

    expect(screen.getByRole("img", { name: "Weekly deploys" })).toBeInTheDocument();
    const bars = container.querySelectorAll('[data-slot="bar-chart-bar"]');
    expect(bars).toHaveLength(3);
    expect(bars[1]).toHaveAttribute("data-highlighted", "true");
    expect(screen.getByText("Mon")).toBeInTheDocument();
    expect(screen.getByText("Tue")).toBeInTheDocument();
    expect(screen.getByText("52")).toBeInTheDocument();
  });

  it("clamps bar height when value > max and handles empty data and max <= 0 safely", () => {
    const { container, rerender } = render(
      <BarChart
        data={[
          { label: "Zero", value: 0 },
          { label: "Spike", value: 250, highlight: true },
        ]}
        max={100}
        height={120}
        label="Overflow bars"
      />,
    );

    const bars = container.querySelectorAll('[data-slot="bar-chart-bar"]');
    expect(bars).toHaveLength(2);
    expect(Number(bars[0]?.getAttribute("height"))).toBe(0);
    expect(Number(bars[1]?.getAttribute("y"))).toBeGreaterThanOrEqual(0);
    expect(container.innerHTML).not.toContain("NaN");

    rerender(<BarChart data={[]} max={0} label="Empty bars" />);
    expect(container.querySelectorAll('[data-slot="bar-chart-bar"]')).toHaveLength(0);
    expect(container.innerHTML).not.toContain("NaN");

    rerender(<BarChart data={[{ label: "NegMax", value: 10 }]} max={-5} label="Negative max" />);
    const singleBar = container.querySelector('[data-slot="bar-chart-bar"]');
    expect(Number(singleBar?.getAttribute("y"))).toBeGreaterThanOrEqual(0);
    expect(container.innerHTML).not.toContain("NaN");
  });
});

describe("RadialGauge", () => {
  it("renders accessible meter gauge with label, sublabel, and clamped value", () => {
    const { container } = render(
      <RadialGauge
        value={78}
        max={100}
        size={140}
        strokeWidth={10}
        label="78%"
        sublabel="HEALTH"
      />,
    );

    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuenow", "78");
    expect(meter).toHaveAttribute("aria-valuemax", "100");
    expect(screen.getByText("78%")).toBeInTheDocument();
    expect(screen.getByText("HEALTH")).toBeInTheDocument();
    expect(container.querySelector('[data-slot="radial-gauge-indicator"]')).toBeInTheDocument();
  });

  it("handles max <= 0, value > max, and NaN without invalid SVG attributes", () => {
    const { container, rerender } = render(
      <RadialGauge value={150} max={100} sublabel="CLAMPED" />,
    );
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "100");
    expect(container.innerHTML).not.toContain("NaN");

    rerender(<RadialGauge value={Number.NaN} max={0} sublabel="SAFE" />);
    const safeMeter = screen.getByRole("meter");
    expect(safeMeter).toHaveAttribute("aria-valuenow", "0");
    expect(safeMeter).toHaveAttribute("aria-valuemax", "100");
    expect(container.innerHTML).not.toContain("NaN");
  });
});
