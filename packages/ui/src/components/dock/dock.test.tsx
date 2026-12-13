import React, { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dock, DockItem, DockSeparator } from "./dock";

function mockReducedMotion(enabled: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: enabled && query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function mockBoundingRect(el: Element, left: number, width = 40, top = 0, height = 40) {
  vi.spyOn(el, "getBoundingClientRect").mockReturnValue({
    x: left,
    y: top,
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    toJSON: () => ({}),
  });
}

describe("Dock, DockItem, DockSeparator", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it("renders accessible toolbar, items, and separator with ref forwarding", () => {
    const dockRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLButtonElement>();
    const onSelect = vi.fn();

    render(
      <Dock ref={dockRef} aria-label="Workspace tools">
        <DockItem ref={itemRef} label="Home" active onClick={onSelect}>
          H
        </DockItem>
        <DockSeparator data-testid="sep" />
        <DockItem label="Settings">S</DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Workspace tools" });
    expect(dockRef.current).toBe(toolbar);
    expect(toolbar).toHaveAttribute("data-slot", "dock");
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");

    const homeButton = screen.getByRole("button", { name: "Home" });
    expect(itemRef.current).toBe(homeButton);
    expect(homeButton).toHaveAttribute("data-slot", "dock-item");
    expect(homeButton).toHaveAttribute("data-active", "true");
    expect(homeButton).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(homeButton);
    expect(onSelect).toHaveBeenCalledTimes(1);

    const sep = screen.getByTestId("sep");
    expect(sep).toHaveAttribute("role", "separator");
    expect(sep).toHaveAttribute("aria-orientation", "vertical");
  });

  it("magnifies items via --dock-scale based on pointer proximity and resets on leave", () => {
    render(
      <Dock aria-label="Quick dock" magnification={1.5} distance={100}>
        <DockItem label="Item 1">1</DockItem>
        <DockItem label="Item 2">2</DockItem>
        <DockItem label="Item 3">3</DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Quick dock" });
    const item1 = screen.getByRole("button", { name: "Item 1" });
    const item2 = screen.getByRole("button", { name: "Item 2" });
    const item3 = screen.getByRole("button", { name: "Item 3" });

    // Centers at 20, 70, 220
    mockBoundingRect(item1, 0, 40);
    mockBoundingRect(item2, 50, 40);
    mockBoundingRect(item3, 200, 40);

    // Pointer directly over item1 center (x=20)
    fireEvent.pointerMove(toolbar, { clientX: 20, clientY: 20 });

    const scale1 = parseFloat(item1.style.getPropertyValue("--dock-scale"));
    const scale2 = parseFloat(item2.style.getPropertyValue("--dock-scale"));
    const scale3 = parseFloat(item3.style.getPropertyValue("--dock-scale"));

    expect(scale1).toBeCloseTo(1.5, 2);
    expect(scale2).toBeGreaterThan(1);
    expect(scale2).toBeLessThan(1.5);
    expect(scale3).toBe(1);

    // Pointer leaves toolbar -> scales reset to 1
    fireEvent.pointerLeave(toolbar);
    expect(parseFloat(item1.style.getPropertyValue("--dock-scale"))).toBe(1);
    expect(parseFloat(item2.style.getPropertyValue("--dock-scale"))).toBe(1);
    expect(parseFloat(item3.style.getPropertyValue("--dock-scale"))).toBe(1);
  });

  it("supports keyboard arrow navigation (ArrowRight, ArrowLeft, Home, End) across enabled items", () => {
    render(
      <Dock aria-label="Keyboard dock">
        <DockItem label="First">1</DockItem>
        <DockItem label="Disabled" disabled>
          X
        </DockItem>
        <DockItem label="Last">3</DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Keyboard dock" });
    const first = screen.getByRole("button", { name: "First" });
    const last = screen.getByRole("button", { name: "Last" });

    first.focus();
    expect(first).toHaveFocus();

    fireEvent.keyDown(toolbar, { key: "ArrowRight" });
    expect(last).toHaveFocus();

    fireEvent.keyDown(toolbar, { key: "Home" });
    expect(first).toHaveFocus();

    fireEvent.keyDown(toolbar, { key: "End" });
    expect(last).toHaveFocus();

    fireEvent.keyDown(toolbar, { key: "ArrowLeft" });
    expect(first).toHaveFocus();
  });

  it("remains static without scaling under prefers-reduced-motion: reduce", () => {
    mockReducedMotion(true);

    render(
      <Dock aria-label="Reduced dock" magnification={1.6} distance={120}>
        <DockItem label="Alpha">A</DockItem>
        <DockItem label="Beta">B</DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Reduced dock" });
    const alpha = screen.getByRole("button", { name: "Alpha" });
    mockBoundingRect(alpha, 0, 40);

    fireEvent.pointerMove(toolbar, { clientX: 20, clientY: 20 });

    expect(alpha.style.getPropertyValue("--dock-scale")).toBe("1");
    expect(toolbar).toHaveAttribute("data-reduced-motion", "true");
  });

  it("supports vertical orientation, tooltip pills, and vertical ArrowDown/ArrowUp navigation", () => {
    render(
      <Dock
        orientation="vertical"
        variant="floating"
        magnification={1.4}
        distance={100}
        aria-label="Vertical rail"
      >
        <DockItem label="Top" showTooltip>
          T
        </DockItem>
        <DockSeparator data-testid="v-sep" />
        <DockItem label="Bottom" showTooltip>
          B
        </DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Vertical rail" });
    expect(toolbar).toHaveAttribute("aria-orientation", "vertical");

    const sep = screen.getByTestId("v-sep");
    expect(sep).toHaveAttribute("aria-orientation", "horizontal");

    const topBtn = screen.getByRole("button", { name: "Top" });
    const bottomBtn = screen.getByRole("button", { name: "Bottom" });

    mockBoundingRect(topBtn, 0, 40, 0, 40);
    mockBoundingRect(bottomBtn, 0, 40, 200, 40);

    fireEvent.pointerMove(toolbar, { clientX: 20, clientY: 20 });
    expect(parseFloat(topBtn.style.getPropertyValue("--dock-scale"))).toBeCloseTo(1.4, 2);
    expect(parseFloat(bottomBtn.style.getPropertyValue("--dock-scale"))).toBe(1);

    topBtn.focus();
    fireEvent.keyDown(toolbar, { key: "ArrowDown" });
    expect(bottomBtn).toHaveFocus();

    fireEvent.keyDown(toolbar, { key: "ArrowUp" });
    expect(topBtn).toHaveFocus();
  });

  it("ignores touch pointer moves and resets scales on pointercancel", () => {
    render(
      <Dock aria-label="Touch guarded dock" magnification={1.5} distance={100}>
        <DockItem label="One">1</DockItem>
      </Dock>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Touch guarded dock" });
    const one = screen.getByRole("button", { name: "One" });
    mockBoundingRect(one, 0, 40);

    // Touch move must not magnify
    fireEvent.pointerMove(toolbar, { clientX: 20, clientY: 20, pointerType: "touch" });
    expect(one.style.getPropertyValue("--dock-scale")).toBe("1");

    // Mouse move magnifies, then pointerCancel resets back to 1
    fireEvent.pointerMove(toolbar, { clientX: 20, clientY: 20, pointerType: "mouse" });
    expect(parseFloat(one.style.getPropertyValue("--dock-scale"))).toBeCloseTo(1.5, 2);

    fireEvent.pointerCancel(toolbar);
    expect(one.style.getPropertyValue("--dock-scale")).toBe("1");
  });
});
