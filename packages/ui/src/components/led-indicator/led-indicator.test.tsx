import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { LedIndicator } from "./led-indicator";

describe("LedIndicator", () => {
  it("renders with role='status' and uppercase mono label when labeled", () => {
    render(<LedIndicator tone="success" state="pulse" label="ONLINE" />);

    const status = screen.getByRole("status");
    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent("ONLINE");
    expect(status).toHaveAttribute("data-tone", "success");
    expect(status).toHaveAttribute("data-state", "pulse");
    const labelEl = status.querySelector('[data-slot="led-indicator-label"]');
    expect(labelEl?.className).toContain(
      "group-data-[surface=inverted]/widget-frame:text-background/75",
    );
  });

  it("renders decorative indicator without status role when unlabeled", () => {
    const { container } = render(<LedIndicator tone="danger" state="steady" size="md" />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    const root = container.querySelector('[data-slot="led-indicator"]');
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).toHaveAttribute("data-size", "md");
  });

  it("applies motion-reduce:animate-none for animated states and supports off state", () => {
    const { container, rerender } = render(
      <LedIndicator tone="signal" state="pulse" label="SYNC" />,
    );
    const dot = container.querySelector('[data-slot="led-indicator-dot"]');
    expect(dot?.className).toContain("motion-reduce:animate-none");

    rerender(<LedIndicator tone="warning" state="blink" label="WARN" />);
    const blinkDot = container.querySelector('[data-slot="led-indicator-dot"]');
    expect(blinkDot?.className).toContain("animate-caret-blink");
    expect(blinkDot?.className).toContain("motion-reduce:animate-none");

    rerender(<LedIndicator tone="primary" state="off" label="STANDBY" />);
    const offRoot = screen.getByRole("status");
    expect(offRoot).toHaveAttribute("data-state", "off");
  });

  it("forwards ref to the root span element", () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<LedIndicator ref={ref} label="TX" />);
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
  });
});
