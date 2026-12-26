import React, { createRef } from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Reveal, RevealGroup } from "./reveal";

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void;

function installControllableIntersectionObserver() {
  const targetCallbacks = new Map<Element, ObserverCallback>();
  const observe = vi.fn();
  const unobserve = vi.fn();
  const disconnect = vi.fn();

  class ControlledIntersectionObserver {
    private readonly cb: ObserverCallback;
    private readonly observed = new Set<Element>();

    constructor(cb: ObserverCallback) {
      this.cb = cb;
    }

    observe = (target: Element) => {
      this.observed.add(target);
      targetCallbacks.set(target, this.cb);
      observe(target);
    };

    unobserve = (target: Element) => {
      this.observed.delete(target);
      targetCallbacks.delete(target);
      unobserve(target);
    };

    disconnect = () => {
      for (const target of this.observed) {
        targetCallbacks.delete(target);
      }
      this.observed.clear();
      disconnect();
    };
  }

  vi.stubGlobal("IntersectionObserver", ControlledIntersectionObserver);

  return {
    observe,
    unobserve,
    disconnect,
    trigger(target: Element, isIntersecting: boolean) {
      targetCallbacks.get(target)?.([
        {
          target,
          isIntersecting,
          intersectionRatio: isIntersecting ? 1 : 0,
        },
      ]);
    },
  };
}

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

describe("Reveal & RevealGroup", () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it("starts hidden and reveals when IntersectionObserver reports intersection", () => {
    const io = installControllableIntersectionObserver();
    const ref = createRef<HTMLDivElement>();

    const { unmount } = render(
      <Reveal ref={ref} direction="up" distance={24} delay={100} data-testid="reveal-item">
        <span>Signal Module</span>
      </Reveal>,
    );

    const el = screen.getByTestId("reveal-item");
    expect(ref.current).toBe(el);
    expect(el).toHaveAttribute("data-slot", "reveal");
    expect(el).toHaveAttribute("data-state", "hidden");
    expect(el.style.opacity).toBe("0");
    expect(el.style.transform).toContain("24px");
    expect(io.observe).toHaveBeenCalledWith(el);

    act(() => {
      io.trigger(el, true);
    });

    expect(el).toHaveAttribute("data-state", "visible");
    expect(el.style.opacity).toBe("1");
    expect(el.style.transitionDelay).toBe("100ms");
    expect(io.unobserve).toHaveBeenCalledWith(el);

    unmount();
    expect(io.disconnect).toHaveBeenCalled();
  });

  it("hides again on scroll exit when once={false}", () => {
    const io = installControllableIntersectionObserver();

    render(
      <Reveal once={false} direction="left" distance={12} data-testid="reveal-item">
        Repeatable
      </Reveal>,
    );

    const el = screen.getByTestId("reveal-item");
    act(() => {
      io.trigger(el, true);
    });
    expect(el).toHaveAttribute("data-state", "visible");
    expect(io.unobserve).not.toHaveBeenCalled();

    act(() => {
      io.trigger(el, false);
    });
    expect(el).toHaveAttribute("data-state", "hidden");
  });

  it("applies staggered transition delays across RevealGroup children", () => {
    const io = installControllableIntersectionObserver();

    render(
      <RevealGroup stagger={75} delay={50} direction="down" data-testid="reveal-group">
        <Reveal data-testid="item-0">First</Reveal>
        <Reveal data-testid="item-1">Second</Reveal>
        <Reveal data-testid="item-2">Third</Reveal>
      </RevealGroup>,
    );

    expect(screen.getByTestId("reveal-group")).toHaveAttribute("data-slot", "reveal-group");

    const item0 = screen.getByTestId("item-0");
    const item1 = screen.getByTestId("item-1");
    const item2 = screen.getByTestId("item-2");

    act(() => {
      io.trigger(item0, true);
      io.trigger(item1, true);
      io.trigger(item2, true);
    });

    expect(item0.style.transitionDelay).toBe("50ms");
    expect(item1.style.transitionDelay).toBe("125ms");
    expect(item2.style.transitionDelay).toBe("200ms");
    expect(item0).toHaveAttribute("data-direction", "down");
  });

  it("falls back gracefully to visible when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);

    render(
      <Reveal direction="right" data-testid="fallback-reveal">
        Always visible
      </Reveal>,
    );

    const el = screen.getByTestId("fallback-reveal");
    expect(el).toHaveAttribute("data-state", "visible");
    expect(el.style.opacity).toBe("1");
  });

  it("renders immediately with zero motion when prefers-reduced-motion: reduce is active", () => {
    mockReducedMotion(true);
    const io = installControllableIntersectionObserver();

    render(
      <Reveal direction="up" distance={32} delay={200} data-testid="reduced-reveal">
        Instant
      </Reveal>,
    );

    const el = screen.getByTestId("reduced-reveal");
    expect(el).toHaveAttribute("data-state", "visible");
    expect(el.style.opacity).toBe("1");
    expect(el.style.transform).toBe("none");
    expect(el.style.transition).toBe("none");
    expect(io.observe).not.toHaveBeenCalled();
  });

  it("supports direction='none' and allows child delay to override RevealGroup stagger", () => {
    const io = installControllableIntersectionObserver();

    render(
      <RevealGroup stagger={100} delay={20}>
        <Reveal direction="none" delay={350} data-testid="override-item">
          Fade only
        </Reveal>
      </RevealGroup>,
    );

    const el = screen.getByTestId("override-item");
    expect(el.style.transform).toBe("none");

    act(() => {
      io.trigger(el, true);
    });
    expect(el.style.transitionDelay).toBe("350ms");
    expect(el).toHaveAttribute("data-state", "visible");
  });
});
