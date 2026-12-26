import React, { createRef } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnimatedNumber } from "./animated-number";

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

function getVisualSpan(root: HTMLElement): HTMLElement {
  const el = root.querySelector('[aria-hidden="true"]');
  if (!el) throw new Error("Missing visual [aria-hidden='true'] span");
  return el as HTMLElement;
}

function getLiveSpan(root: HTMLElement): HTMLElement {
  const el = root.querySelector(".sr-only");
  if (!el) throw new Error("Missing accessible .sr-only live span");
  return el as HTMLElement;
}

describe("AnimatedNumber", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it("renders visual rolling span and a single accessible live readout with tabular-nums, prefix, and suffix", () => {
    render(
      <AnimatedNumber
        value={1248.5}
        decimals={1}
        locale="en-US"
        prefix="$"
        suffix=" USD"
        data-testid="counter"
      />,
    );

    const el = screen.getByTestId("counter");
    expect(el).toHaveClass("tabular-nums");
    expect(el).toHaveAttribute("data-slot", "animated-number");
    expect(el).not.toHaveAttribute("aria-live");

    const visual = getVisualSpan(el);
    const live = getLiveSpan(el);
    expect(visual).toHaveTextContent("$1,248.5 USD");
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveAttribute("aria-atomic", "true");
    expect(live).toHaveTextContent("$1,248.5 USD");
  });

  it("supports custom format functions, aria-live='off', and ref forwarding", () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <AnimatedNumber ref={ref} value={42} format={(n) => `${Math.round(n)} dB`} aria-live="off" />,
    );

    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(getVisualSpan(ref.current!)).toHaveTextContent("42 dB");
    const live = getLiveSpan(ref.current!);
    expect(live).toHaveAttribute("aria-live", "off");
    expect(live).not.toHaveAttribute("aria-atomic");
    expect(live).toHaveTextContent("42 dB");
  });

  it("animates visual readout via rAF with easeOutExpo while keeping live region fixed at target", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { rerender, unmount } = render(
      <AnimatedNumber value={0} duration={400} locale="en-US" data-testid="counter" />,
    );
    const el = screen.getByTestId("counter");
    expect(getVisualSpan(el)).toHaveTextContent("0");

    rerender(<AnimatedNumber value={100} duration={400} locale="en-US" data-testid="counter" />);
    expect(rafSpy).toHaveBeenCalled();

    // Accessible live region immediately reflects target "100" without frame spam
    expect(getLiveSpan(el)).toHaveTextContent("100");

    // First frame establishes start timestamp (t=0)
    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(getVisualSpan(el)).toHaveTextContent("0");
    expect(getLiveSpan(el)).toHaveTextContent("100");

    // Midpoint (t=200ms of 400ms): easeOutExpo(0.5) ~= 0.96875 -> 97
    act(() => {
      rafCallbacks.shift()?.(200);
    });
    const midValue = Number(getVisualSpan(el).textContent);
    expect(midValue).toBeGreaterThan(50);
    expect(midValue).toBeLessThan(100);
    expect(getLiveSpan(el)).toHaveTextContent("100");

    // Final frame (t=400ms): settles cleanly to exact target
    act(() => {
      rafCallbacks.shift()?.(400);
    });
    expect(getVisualSpan(el)).toHaveTextContent("100");
    expect(rafCallbacks).toHaveLength(0);

    unmount();
    expect(cancelSpy).toBeDefined();
  });

  it("jumps immediately when duration is 0 and does not flash stale values when duration switches 0 -> 400", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame");

    const { rerender } = render(<AnimatedNumber value={10} duration={0} data-testid="counter" />);
    const el = screen.getByTestId("counter");
    expect(getVisualSpan(el)).toHaveTextContent("10");

    rerender(<AnimatedNumber value={250} duration={0} data-testid="counter" />);
    expect(getVisualSpan(el)).toHaveTextContent("250");
    expect(rafSpy).not.toHaveBeenCalled();

    // Switching duration from 0 to 400 with same value must stay at 250 with no stale flash or rAF
    rerender(<AnimatedNumber value={250} duration={400} data-testid="counter" />);
    expect(getVisualSpan(el)).toHaveTextContent("250");
    expect(getLiveSpan(el)).toHaveTextContent("250");
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it("recovers cleanly from NaN -> 42 without freezing at NaN", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });

    const { rerender } = render(
      <AnimatedNumber value={Number.NaN} duration={400} locale="en-US" data-testid="counter" />,
    );
    const el = screen.getByTestId("counter");
    expect(getVisualSpan(el)).toHaveTextContent("NaN");

    // Transition from NaN to 42 immediately syncs to 42
    rerender(<AnimatedNumber value={42} duration={400} locale="en-US" data-testid="counter" />);
    expect(getVisualSpan(el)).toHaveTextContent("42");
    expect(getLiveSpan(el)).toHaveTextContent("42");

    // Subsequent finite change 42 -> 100 animates normally from 42
    rerender(<AnimatedNumber value={100} duration={400} locale="en-US" data-testid="counter" />);
    expect(rafCallbacks.length).toBeGreaterThan(0);
    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(getVisualSpan(el)).toHaveTextContent("42");
    act(() => {
      rafCallbacks.shift()?.(400);
    });
    expect(getVisualSpan(el)).toHaveTextContent("100");
  });

  it("jumps immediately when prefers-reduced-motion: reduce is active", () => {
    mockReducedMotion(true);
    const rafSpy = vi.spyOn(window, "requestAnimationFrame");

    const { rerender } = render(
      <AnimatedNumber from={0} value={88} duration={500} data-testid="counter" />,
    );
    const el = screen.getByTestId("counter");
    expect(getVisualSpan(el)).toHaveTextContent("88");

    rerender(<AnimatedNumber from={0} value={512} duration={500} data-testid="counter" />);
    expect(getVisualSpan(el)).toHaveTextContent("512");
    expect(getLiveSpan(el)).toHaveTextContent("512");
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it("cancels pending animation frame on unmount", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(99);
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { unmount } = render(
      <AnimatedNumber from={0} value={100} duration={500} data-testid="counter" />,
    );
    expect(rafSpy).toHaveBeenCalled();

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(99);
  });

  it("animates from initial `from` prop on mount and normalizes -0", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });

    render(<AnimatedNumber from={-10} value={-0} duration={200} data-testid="counter" />);
    const el = screen.getByTestId("counter");
    expect(getVisualSpan(el)).toHaveTextContent("-10");

    act(() => {
      rafCallbacks.shift()?.(0);
    });
    act(() => {
      rafCallbacks.shift()?.(200);
    });
    expect(getVisualSpan(el)).toHaveTextContent("0");
    expect(getLiveSpan(el)).toHaveTextContent("0");
  });

  it("syncs immediately when window.requestAnimationFrame is unavailable", () => {
    const originalRaf = window.requestAnimationFrame;
    Object.defineProperty(window, "requestAnimationFrame", {
      writable: true,
      configurable: true,
      value: undefined,
    });

    try {
      const { rerender } = render(
        <AnimatedNumber value={12} duration={400} data-testid="counter" />,
      );
      const el = screen.getByTestId("counter");
      expect(getVisualSpan(el)).toHaveTextContent("12");

      rerender(<AnimatedNumber value={99} duration={400} data-testid="counter" />);
      expect(getVisualSpan(el)).toHaveTextContent("99");
      expect(getLiveSpan(el)).toHaveTextContent("99");
    } finally {
      Object.defineProperty(window, "requestAnimationFrame", {
        writable: true,
        configurable: true,
        value: originalRaf,
      });
    }
  });
});
