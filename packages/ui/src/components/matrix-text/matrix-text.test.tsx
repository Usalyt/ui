import React, { createRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MatrixText } from "./matrix-text";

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

function getSrOnlySpan(root: HTMLElement): HTMLElement {
  const el = root.querySelector(".sr-only");
  if (!el) throw new Error("Missing accessible .sr-only span");
  return el as HTMLElement;
}

describe("MatrixText", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it("exposes stable .sr-only text while [aria-hidden='true'] scrambles and resolves left-to-right via rAF", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const onComplete = vi.fn();
    render(
      <MatrixText
        text="BRAUN 01"
        duration={400}
        as="h2"
        onComplete={onComplete}
        data-testid="matrix"
      />,
    );

    const heading = screen.getByRole("heading", { level: 2, name: "BRAUN 01" });
    expect(heading).not.toHaveAttribute("aria-label");
    expect(heading).toHaveAttribute("data-slot", "matrix-text");

    const srOnly = getSrOnlySpan(heading);
    const visual = getVisualSpan(heading);
    expect(srOnly).toHaveTextContent("BRAUN 01");

    // Start frame (t=0): visual glyphs scrambled, preserves whitespace at index 5
    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(visual.textContent).toHaveLength("BRAUN 01".length);
    expect(visual.textContent?.[5]).toBe(" ");
    expect(visual.textContent).not.toBe("BRAUN 01");
    expect(srOnly).toHaveTextContent("BRAUN 01");

    // Midpoint (t=200ms): first half locked left-to-right ("BRAU")
    act(() => {
      rafCallbacks.shift()?.(200);
    });
    expect(visual.textContent?.startsWith("BRAU")).toBe(true);
    expect(visual.textContent).not.toBe("BRAUN 01");

    // Complete (t=400ms): resolves cleanly to exact text
    act(() => {
      rafCallbacks.shift()?.(400);
    });
    expect(visual.textContent).toBe("BRAUN 01");
    expect(heading).toHaveAttribute("data-state", "idle");
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("omits aria-label on span/p hosts and supports trigger='hover' with clean text reset on prop change", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { rerender } = render(
      <MatrixText text="TELEMETRY" trigger="hover" duration={300} data-testid="matrix" />,
    );

    const el = screen.getByTestId("matrix");
    expect(el).not.toHaveAttribute("aria-label");
    expect(getSrOnlySpan(el)).toHaveTextContent("TELEMETRY");
    expect(getVisualSpan(el).textContent).toBe("TELEMETRY");
    expect(rafSpy).not.toHaveBeenCalled();

    fireEvent.mouseEnter(el);
    expect(rafSpy).toHaveBeenCalled();

    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(getVisualSpan(el).textContent).not.toBe("TELEMETRY");
    expect(el).toHaveAttribute("data-state", "scrambling");

    // Changing text mid-hover-scramble cancels animation and shows clean updated text
    rerender(<MatrixText text="CALIBRATED" trigger="hover" duration={300} data-testid="matrix" />);
    expect(cancelSpy).toHaveBeenCalled();
    expect(el).toHaveAttribute("data-state", "idle");
    expect(getVisualSpan(el).textContent).toBe("CALIBRATED");
    expect(getSrOnlySpan(el)).toHaveTextContent("CALIBRATED");
  });

  it("supports trigger='manual' and restores clean text when active flips true -> false mid-scramble", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((cb: FrameRequestCallback) => {
        rafCallbacks.push(cb);
        return rafCallbacks.length;
      });
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const ref = createRef<HTMLParagraphElement>();
    const { rerender } = render(
      <MatrixText ref={ref} text="OS 3.0" as="p" trigger="manual" active={false} duration={200} />,
    );

    expect(ref.current).toBeInstanceOf(HTMLParagraphElement);
    expect(ref.current).not.toHaveAttribute("aria-label");
    expect(getVisualSpan(ref.current!).textContent).toBe("OS 3.0");
    expect(rafSpy).not.toHaveBeenCalled();

    rerender(<MatrixText ref={ref} text="OS 3.0" as="p" trigger="manual" active duration={200} />);
    expect(rafSpy).toHaveBeenCalled();

    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(ref.current).toHaveAttribute("data-state", "scrambling");
    expect(getVisualSpan(ref.current!).textContent).not.toBe("OS 3.0");

    // Interrupt mid-scramble by flipping active -> false
    rerender(
      <MatrixText ref={ref} text="OS 3.0" as="p" trigger="manual" active={false} duration={200} />,
    );
    expect(cancelSpy).toHaveBeenCalled();
    expect(ref.current).toHaveAttribute("data-state", "idle");
    expect(getVisualSpan(ref.current!).textContent).toBe("OS 3.0");
  });

  it("skips scramble under prefers-reduced-motion: reduce and invokes onComplete for manual trigger", () => {
    mockReducedMotion(true);
    const rafSpy = vi.spyOn(window, "requestAnimationFrame");
    const onComplete = vi.fn();

    render(
      <MatrixText
        text="NOTHING DOT"
        trigger="manual"
        active
        duration={500}
        onComplete={onComplete}
        data-testid="matrix"
      />,
    );

    const el = screen.getByTestId("matrix");
    expect(getVisualSpan(el).textContent).toBe("NOTHING DOT");
    expect(getSrOnlySpan(el)).toHaveTextContent("NOTHING DOT");
    expect(el).toHaveAttribute("data-state", "idle");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it("uses custom charset, supports h1 tag, and cancels rAF on unmount", () => {
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb: FrameRequestCallback) => {
      rafCallbacks.push(cb);
      return 42;
    });
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { unmount } = render(
      <MatrixText text="DOT" as="h1" charset="·•" duration={300} data-testid="custom-matrix" />,
    );

    const h1 = screen.getByRole("heading", { level: 1, name: "DOT" });
    act(() => {
      rafCallbacks.shift()?.(0);
    });
    expect(getVisualSpan(h1).textContent).toMatch(/^[·•]{3}$/);
    expect(getSrOnlySpan(h1)).toHaveTextContent("DOT");

    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(42);
  });
});
