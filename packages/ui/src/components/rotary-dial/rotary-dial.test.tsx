import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { RotaryDial } from "./rotary-dial";

describe("RotaryDial", () => {
  it("renders accessible slider role with ARIA value attributes and tabular readout", () => {
    render(<RotaryDial defaultValue={45} min={0} max={100} label="Master Gain" unit="%" />);

    const slider = screen.getByRole("slider", { name: "Master Gain" });
    expect(slider).toBeInTheDocument();
    expect(slider).toHaveAttribute("aria-valuemin", "0");
    expect(slider).toHaveAttribute("aria-valuemax", "100");
    expect(slider).toHaveAttribute("aria-valuenow", "45");
    expect(screen.getByText("45%")).toBeInTheDocument();
  });

  it("supports full keyboard navigation (Arrows, PageUp/Down, Home/End)", () => {
    const onValueChange = vi.fn();
    render(
      <RotaryDial
        defaultValue={50}
        min={0}
        max={100}
        step={5}
        largeStep={20}
        label="Density"
        onValueChange={onValueChange}
      />,
    );

    const slider = screen.getByRole("slider", { name: "Density" });

    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "55");
    expect(onValueChange).toHaveBeenLastCalledWith(55);

    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(slider).toHaveAttribute("aria-valuenow", "60");

    fireEvent.keyDown(slider, { key: "ArrowDown" });
    expect(slider).toHaveAttribute("aria-valuenow", "55");

    fireEvent.keyDown(slider, { key: "ArrowLeft" });
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    fireEvent.keyDown(slider, { key: "PageUp" });
    expect(slider).toHaveAttribute("aria-valuenow", "70");

    fireEvent.keyDown(slider, { key: "PageDown" });
    expect(slider).toHaveAttribute("aria-valuenow", "50");

    fireEvent.keyDown(slider, { key: "End" });
    expect(slider).toHaveAttribute("aria-valuenow", "100");

    fireEvent.keyDown(slider, { key: "Home" });
    expect(slider).toHaveAttribute("aria-valuenow", "0");
  });

  it("supports pointer drag interactions to adjust value", () => {
    const onValueChange = vi.fn();
    render(
      <RotaryDial
        defaultValue={50}
        min={0}
        max={100}
        step={1}
        label="Frequency"
        onValueChange={onValueChange}
      />,
    );

    const slider = screen.getByRole("slider", { name: "Frequency" });
    fireEvent.pointerDown(slider, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(slider, { clientX: 100, clientY: 70, pointerId: 1 });
    fireEvent.pointerUp(slider, { clientX: 100, clientY: 70, pointerId: 1 });

    const nextValue = Number(slider.getAttribute("aria-valuenow"));
    expect(nextValue).toBeGreaterThan(50);
    expect(onValueChange).toHaveBeenCalledWith(nextValue);
  });

  it("supports controlled mode and ignores interaction when disabled", () => {
    const onValueChange = vi.fn();
    render(<RotaryDial value={30} disabled label="Locked Dial" onValueChange={onValueChange} />);

    const slider = screen.getByRole("slider", { name: "Locked Dial" });
    expect(slider).toHaveAttribute("aria-disabled", "true");
    fireEvent.keyDown(slider, { key: "ArrowUp" });
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).toHaveAttribute("aria-valuenow", "30");
  });

  it("handles min === max, NaN values, non-primary mouse buttons, and custom style merge", () => {
    const onValueChange = vi.fn();
    const { container, rerender } = render(
      <RotaryDial
        value={Number.NaN}
        min={10}
        max={100}
        label="Sanitized Dial"
        style={{ opacity: 0.9 }}
        onValueChange={onValueChange}
      />,
    );

    const slider = screen.getByRole("slider", { name: "Sanitized Dial" });
    expect(slider).toHaveAttribute("aria-valuenow", "10");
    expect(slider).toHaveStyle("opacity: 0.9");
    expect(container.innerHTML).not.toContain("NaN");

    // Non-primary mouse button (right click) should not start dragging
    fireEvent.pointerDown(slider, {
      clientX: 100,
      clientY: 100,
      pointerId: 2,
      pointerType: "mouse",
      button: 2,
    });
    fireEvent.pointerMove(slider, { clientX: 100, clientY: 40, pointerId: 2 });
    expect(onValueChange).not.toHaveBeenCalled();

    // Degenerate min === max should not fabricate min + 100
    rerender(<RotaryDial value={25} min={25} max={25} label="Degenerate Dial" />);
    const degenerate = screen.getByRole("slider", { name: "Degenerate Dial" });
    expect(degenerate).toHaveAttribute("aria-valuemin", "25");
    expect(degenerate).toHaveAttribute("aria-valuemax", "25");
    expect(degenerate).toHaveAttribute("aria-valuenow", "25");
    expect(container.innerHTML).not.toContain("NaN");
  });

  it("forwards ref to the interactive slider element", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<RotaryDial ref={ref} label="Ref Dial" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
});
