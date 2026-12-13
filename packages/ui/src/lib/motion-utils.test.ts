import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MOTION_DURATION,
  MOTION_EASING,
  MOTION_EASING_VAR,
  clamp,
  easeOutCubic,
  easeOutExpo,
  usePrefersReducedMotion,
} from "./motion-utils";

function ReducedMotionProbe() {
  const reduced = usePrefersReducedMotion();
  return React.createElement(
    "span",
    { "data-testid": "reduced-motion" },
    reduced ? "reduced" : "full",
  );
}

describe("motion-utils", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  describe("constants", () => {
    it("exports Braun & Nothing easing curves matching design tokens", () => {
      expect(MOTION_EASING.outExpo).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
      expect(MOTION_EASING.mechanical).toBe("cubic-bezier(0.2, 0.8, 0.2, 1)");
      expect(MOTION_EASING.snappy).toBe("cubic-bezier(0.25, 1, 0.5, 1)");
      expect(MOTION_EASING_VAR.outExpo).toBe(
        "var(--ease-out-expo, cubic-bezier(0.22, 1, 0.36, 1))",
      );
      expect(MOTION_EASING_VAR.mechanical).toBe(
        "var(--ease-mechanical, cubic-bezier(0.2, 0.8, 0.2, 1))",
      );
      expect(MOTION_EASING_VAR.snappy).toBe("var(--ease-snappy, cubic-bezier(0.25, 1, 0.5, 1))");
    });

    it("exports ordered duration presets in milliseconds matching theme.css", () => {
      expect(MOTION_DURATION.instant).toBe(80);
      expect(MOTION_DURATION.fast).toBe(150);
      expect(MOTION_DURATION.normal).toBe(220);
      expect(MOTION_DURATION.slow).toBe(350);
      expect(MOTION_DURATION.deliberate).toBe(700);
    });
  });

  describe("pure math helpers", () => {
    it("clamps numbers to [min, max] and handles inverted bounds safely", () => {
      expect(clamp(5, 0, 10)).toBe(5);
      expect(clamp(-3, 0, 10)).toBe(0);
      expect(clamp(42, 0, 10)).toBe(10);
      expect(clamp(5, 10, 0)).toBe(5);
      expect(clamp(15, 10, 0)).toBe(10);
      expect(clamp(Number.NaN, 2, 10)).toBe(2);
    });

    it("computes easeOutExpo accurately with boundary clamping", () => {
      expect(easeOutExpo(-0.5)).toBe(0);
      expect(easeOutExpo(0)).toBe(0);
      expect(easeOutExpo(1)).toBe(1);
      expect(easeOutExpo(1.5)).toBe(1);
      expect(easeOutExpo(0.5)).toBeCloseTo(1 - Math.pow(2, -5), 6);
      expect(easeOutExpo(0.25)).toBeGreaterThan(0.25);
    });

    it("computes easeOutCubic accurately with boundary clamping", () => {
      expect(easeOutCubic(-1)).toBe(0);
      expect(easeOutCubic(0)).toBe(0);
      expect(easeOutCubic(1)).toBe(1);
      expect(easeOutCubic(2)).toBe(1);
      expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 6);
    });
  });

  describe("usePrefersReducedMotion", () => {
    it("returns false by default when reduced motion is not active", () => {
      render(React.createElement(ReducedMotionProbe));
      expect(screen.getByTestId("reduced-motion")).toHaveTextContent("full");
    });

    it("returns true immediately when prefers-reduced-motion: reduce matches", () => {
      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: query === "(prefers-reduced-motion: reduce)",
          media: query,
          onchange: null,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      render(React.createElement(ReducedMotionProbe));
      expect(screen.getByTestId("reduced-motion")).toHaveTextContent("reduced");
    });

    it("subscribes to matchMedia change events and cleans up on unmount", () => {
      let matches = false;
      const listeners = new Set<() => void>();
      const addEventListener = vi.fn((event: string, listener: () => void) => {
        if (event === "change") listeners.add(listener);
      });
      const removeEventListener = vi.fn((event: string, listener: () => void) => {
        if (event === "change") listeners.delete(listener);
      });

      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          get matches() {
            return matches;
          },
          media: query,
          onchange: null,
          addEventListener,
          removeEventListener,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });

      const { unmount } = render(React.createElement(ReducedMotionProbe));
      expect(screen.getByTestId("reduced-motion")).toHaveTextContent("full");
      expect(addEventListener).toHaveBeenCalledWith("change", expect.any(Function));

      act(() => {
        matches = true;
        listeners.forEach((fn) => fn());
      });
      expect(screen.getByTestId("reduced-motion")).toHaveTextContent("reduced");

      unmount();
      expect(removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
      expect(listeners.size).toBe(0);
    });

    it("falls back to legacy addListener / removeListener when addEventListener is unavailable", () => {
      let matches = false;
      const listeners = new Set<() => void>();
      const addListener = vi.fn((listener: () => void) => {
        listeners.add(listener);
      });
      const removeListener = vi.fn((listener: () => void) => {
        listeners.delete(listener);
      });

      Object.defineProperty(window, "matchMedia", {
        writable: true,
        configurable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          get matches() {
            return matches;
          },
          media: query,
          onchange: null,
          addListener,
          removeListener,
        })),
      });

      const { unmount } = render(React.createElement(ReducedMotionProbe));
      expect(addListener).toHaveBeenCalledTimes(1);

      act(() => {
        matches = true;
        listeners.forEach((fn) => fn());
      });
      expect(screen.getByTestId("reduced-motion")).toHaveTextContent("reduced");

      unmount();
      expect(removeListener).toHaveBeenCalledTimes(1);
    });

    it("renders safely during SSR without throwing", () => {
      const html = renderToString(React.createElement(ReducedMotionProbe));
      expect(html).toContain("full");
    });
  });
});
