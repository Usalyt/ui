"use client";

import * as React from "react";
import {
  MOTION_DURATION,
  MOTION_EASING_VAR,
  usePrefersReducedMotion,
} from "../../lib/motion-utils";
import { cn } from "../../lib/utils";

export type RevealDirection = "up" | "down" | "left" | "right" | "none";

interface RevealGroupContextValue {
  stagger: number;
  delay: number;
  direction?: RevealDirection;
  distance?: number;
  duration?: number;
  once?: boolean;
  threshold?: number;
}

const RevealGroupContext = React.createContext<RevealGroupContextValue | null>(null);
const RevealIndexContext = React.createContext<number>(0);

const emptySubscribe = () => () => {};

function useHasIntersectionObserver(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => typeof IntersectionObserver !== "undefined",
    () => false,
  );
}

function getHiddenTransform(direction: RevealDirection, distance: number): string {
  const offset = Math.max(0, distance);
  switch (direction) {
    case "up":
      return `translate3d(0, ${offset}px, 0)`;
    case "down":
      return `translate3d(0, -${offset}px, 0)`;
    case "left":
      return `translate3d(${offset}px, 0, 0)`;
    case "right":
      return `translate3d(-${offset}px, 0, 0)`;
    case "none":
      return "none";
  }
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

function wrapIndexedChildren(children: React.ReactNode): React.ReactNode {
  const items = React.Children.toArray(children);
  const result: React.ReactNode[] = [];
  let elementIndex = 0;

  for (const child of items) {
    if (!React.isValidElement(child)) {
      result.push(child);
      continue;
    }

    const currentIndex = elementIndex;
    elementIndex += 1;
    result.push(
      <RevealIndexContext.Provider key={child.key ?? currentIndex} value={currentIndex}>
        {child}
      </RevealIndexContext.Provider>,
    );
  }

  return result;
}

export interface RevealGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Delay increment in milliseconds between successive child reveals. */
  stagger?: number;
  /** Base delay in milliseconds applied to the first item in the group. */
  delay?: number;
  /** Default entrance direction inherited by child `Reveal` items. */
  direction?: RevealDirection;
  /** Default translation distance in pixels inherited by child `Reveal` items. */
  distance?: number;
  /** Default transition duration in milliseconds inherited by child `Reveal` items. */
  duration?: number;
  /** Whether child reveals animate only on the first viewport entry. */
  once?: boolean;
  /** Default IntersectionObserver threshold inherited by child `Reveal` items. */
  threshold?: number;
}

export const RevealGroup = React.forwardRef<HTMLDivElement, RevealGroupProps>(
  (
    {
      stagger = 60,
      delay = 0,
      direction,
      distance,
      duration,
      once,
      threshold,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const contextValue = React.useMemo<RevealGroupContextValue>(
      () => ({
        stagger,
        delay,
        direction,
        distance,
        duration,
        once,
        threshold,
      }),
      [stagger, delay, direction, distance, duration, once, threshold],
    );

    const indexedChildren = wrapIndexedChildren(children);

    return (
      <RevealGroupContext.Provider value={contextValue}>
        <div ref={ref} data-slot="reveal-group" className={cn(className)} {...props}>
          {indexedChildren}
        </div>
      </RevealGroupContext.Provider>
    );
  },
);
RevealGroup.displayName = "RevealGroup";

export interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Direction the content travels toward its resting position. */
  direction?: RevealDirection;
  /** Transition delay in milliseconds. Overrides any inherited `RevealGroup` stagger delay. */
  delay?: number;
  /** Transition duration in milliseconds. */
  duration?: number;
  /** Translation travel distance in pixels. */
  distance?: number;
  /** When `true` (default), stays visible after its first intersection. */
  once?: boolean;
  /** IntersectionObserver visibility threshold between `0` and `1`. */
  threshold?: number;
  /** Optional explicit stagger index when nested inside a `RevealGroup`. */
  index?: number;
}

export const Reveal = React.forwardRef<HTMLDivElement, RevealProps>(
  (
    {
      direction,
      delay,
      duration,
      distance,
      once,
      threshold,
      index,
      className,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const group = React.useContext(RevealGroupContext);
    const contextIndex = React.useContext(RevealIndexContext);
    const prefersReducedMotion = usePrefersReducedMotion();
    const hasIntersectionObserver = useHasIntersectionObserver();

    const effectiveDirection = direction ?? group?.direction ?? "up";
    const effectiveDistance = distance ?? group?.distance ?? 16;
    const effectiveDuration = duration ?? group?.duration ?? MOTION_DURATION.slow;
    const effectiveOnce = once ?? group?.once ?? true;
    const effectiveThreshold = threshold ?? group?.threshold ?? 0.1;
    const effectiveIndex = index ?? contextIndex;
    const effectiveDelay =
      delay !== undefined ? delay : group ? group.delay + effectiveIndex * group.stagger : 0;

    const [hasIntersected, setHasIntersected] = React.useState(false);
    const nodeRef = React.useRef<HTMLDivElement | null>(null);

    const setMergedRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        nodeRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    React.useEffect(() => {
      if (prefersReducedMotion || !hasIntersectionObserver) {
        return;
      }

      const target = nodeRef.current;
      if (!target) {
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target !== target) {
              continue;
            }
            if (entry.isIntersecting) {
              setHasIntersected(true);
              if (effectiveOnce) {
                observer.unobserve(target);
              }
            } else if (!effectiveOnce) {
              setHasIntersected(false);
            }
          }
        },
        { threshold: effectiveThreshold },
      );

      observer.observe(target);

      return () => {
        observer.disconnect();
      };
    }, [prefersReducedMotion, hasIntersectionObserver, effectiveOnce, effectiveThreshold]);

    const isVisible = prefersReducedMotion || !hasIntersectionObserver || hasIntersected;

    const motionStyle: React.CSSProperties = prefersReducedMotion
      ? {
          opacity: 1,
          transform: "none",
          transition: "none",
        }
      : {
          opacity: isVisible ? 1 : 0,
          transform: isVisible
            ? "translate3d(0, 0, 0)"
            : getHiddenTransform(effectiveDirection, effectiveDistance),
          transitionProperty: "opacity, transform",
          transitionDuration: `${Math.max(0, effectiveDuration)}ms`,
          transitionTimingFunction: MOTION_EASING_VAR.outExpo,
          transitionDelay: isVisible ? `${Math.max(0, effectiveDelay)}ms` : "0ms",
        };

    return (
      <div
        ref={setMergedRef}
        data-slot="reveal"
        data-state={isVisible ? "visible" : "hidden"}
        data-direction={effectiveDirection}
        className={cn("motion-reduce:transition-none motion-reduce:transform-none", className)}
        style={{ ...motionStyle, ...style }}
        {...props}
      >
        {children}
      </div>
    );
  },
);
Reveal.displayName = "Reveal";
