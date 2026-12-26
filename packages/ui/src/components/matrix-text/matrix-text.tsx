"use client";

import * as React from "react";
import { MOTION_DURATION, clamp, usePrefersReducedMotion } from "../../lib/motion-utils";
import { cn } from "../../lib/utils";

export const DEFAULT_MATRIX_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ.:/+-_#";

export type MatrixTextElement = "span" | "p" | "h1" | "h2" | "h3";
export type MatrixTextTrigger = "mount" | "hover" | "manual";

export interface MatrixTextProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Final text string to reveal and expose to assistive technology. */
  text: string;
  /** When the dot-matrix scramble should start. Defaults to `"mount"`. */
  trigger?: MatrixTextTrigger;
  /** Controls manual triggering when `trigger="manual"`. Scrambles whenever this transitions to `true`. */
  active?: boolean;
  /** Scramble duration in milliseconds. Defaults to 700 (`MOTION_DURATION.deliberate`). */
  duration?: number;
  /** Character set used for intermediate unresolved matrix glyphs. */
  charset?: string;
  /** Semantic HTML element rendered as the root container. */
  as?: MatrixTextElement;
  /** Callback invoked when the text finishes resolving. */
  onComplete?: () => void;
}

interface ScrambleSessionState {
  isScrambling: boolean;
  displayText: string;
  text: string;
  trigger: MatrixTextTrigger;
  manualActive: boolean;
}

function buildScrambledFrame(
  target: string,
  progress: number,
  charset: string,
  frameStep: number,
): string {
  const safeCharset = charset.length > 0 ? charset : DEFAULT_MATRIX_CHARSET;
  const resolvedCount = Math.floor(clamp(progress, 0, 1) * target.length);
  let output = "";

  for (let i = 0; i < target.length; i += 1) {
    const ch = target[i];
    if (i < resolvedCount || /\s/.test(ch)) {
      output += ch;
      continue;
    }

    const baseIndex = Math.abs((frameStep * 7 + i * 13 + ch.charCodeAt(0)) % safeCharset.length);
    let candidate = safeCharset[baseIndex];
    if (candidate === ch && safeCharset.length > 1) {
      candidate = safeCharset[(baseIndex + 1) % safeCharset.length];
    }
    output += candidate;
  }

  return output;
}

export const MatrixText = React.forwardRef<HTMLElement, MatrixTextProps>(
  (
    {
      text,
      trigger = "mount",
      active = false,
      duration = MOTION_DURATION.deliberate,
      charset = DEFAULT_MATRIX_CHARSET,
      as = "span",
      onComplete,
      onMouseEnter,
      className,
      "aria-label": ariaLabel,
      ...props
    },
    ref,
  ) => {
    const prefersReducedMotion = usePrefersReducedMotion();
    const isReduced = prefersReducedMotion || duration <= 0;

    const [session, setSession] = React.useState<ScrambleSessionState>({
      isScrambling: false,
      displayText: text,
      text,
      trigger,
      manualActive: active,
    });

    const frameIdRef = React.useRef<number | null>(null);
    const onCompleteRef = React.useRef(onComplete);

    React.useEffect(() => {
      onCompleteRef.current = onComplete;
    }, [onComplete]);

    const stopAnimation = React.useCallback((reset = false) => {
      if (frameIdRef.current !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(frameIdRef.current);
        frameIdRef.current = null;
      }
      if (reset) {
        setSession((prev) => (prev.isScrambling ? { ...prev, isScrambling: false } : prev));
      }
    }, []);

    const startScramble = React.useCallback(() => {
      stopAnimation(false);

      if (
        isReduced ||
        text.length === 0 ||
        typeof window === "undefined" ||
        typeof window.requestAnimationFrame !== "function"
      ) {
        return;
      }

      let startTime: number | null = null;
      let frameIndex = 0;

      const step = (timestamp: number) => {
        if (startTime === null) {
          startTime = timestamp;
        }
        const elapsed = Math.max(0, timestamp - startTime);
        const progress = clamp(elapsed / duration, 0, 1);

        if (progress >= 1) {
          frameIdRef.current = null;
          setSession({
            isScrambling: false,
            displayText: text,
            text,
            trigger,
            manualActive: active,
          });
          onCompleteRef.current?.();
          return;
        }

        const timeStep = Math.floor(elapsed / 32) + frameIndex;
        frameIndex += 1;
        setSession({
          isScrambling: true,
          displayText: buildScrambledFrame(text, progress, charset, timeStep),
          text,
          trigger,
          manualActive: active,
        });
        frameIdRef.current = window.requestAnimationFrame(step);
      };

      frameIdRef.current = window.requestAnimationFrame(step);
    }, [stopAnimation, isReduced, text, duration, charset, trigger, active]);

    React.useEffect(() => {
      if (isReduced) {
        stopAnimation(true);
        if (trigger === "manual" && active) {
          onCompleteRef.current?.();
        }
        return;
      }

      if (trigger === "mount") {
        startScramble();
      } else if (trigger === "manual" && active) {
        startScramble();
      } else {
        stopAnimation(true);
      }

      return () => {
        stopAnimation(false);
      };
    }, [trigger, active, isReduced, text, startScramble, stopAnimation]);

    const handleMouseEnter = React.useCallback(
      (event: React.MouseEvent<HTMLElement>) => {
        if (trigger === "hover" && !isReduced) {
          startScramble();
        }
        onMouseEnter?.(event);
      },
      [trigger, isReduced, startScramble, onMouseEnter],
    );

    const isScrambling =
      !isReduced &&
      session.isScrambling &&
      session.text === text &&
      session.trigger === trigger &&
      (trigger !== "manual" || (active && session.manualActive));

    const visibleText = isScrambling ? session.displayText : text;
    const state = isScrambling ? "scrambling" : "idle";

    const sharedProps = {
      "data-slot": "matrix-text",
      "data-state": state,
      onMouseEnter: trigger === "hover" || onMouseEnter ? handleMouseEnter : undefined,
      className: cn(
        as === "span" ? "inline-block" : "block",
        "font-mono tabular-nums tracking-wider",
        className,
      ),
      ...props,
    };

    const inner = (
      <>
        <span className="sr-only">{ariaLabel ?? text}</span>
        <span aria-hidden="true">{visibleText}</span>
      </>
    );

    switch (as) {
      case "h1":
        return (
          <h1 ref={ref as React.ForwardedRef<HTMLHeadingElement>} {...sharedProps}>
            {inner}
          </h1>
        );
      case "h2":
        return (
          <h2 ref={ref as React.ForwardedRef<HTMLHeadingElement>} {...sharedProps}>
            {inner}
          </h2>
        );
      case "h3":
        return (
          <h3 ref={ref as React.ForwardedRef<HTMLHeadingElement>} {...sharedProps}>
            {inner}
          </h3>
        );
      case "p":
        return (
          <p ref={ref as React.ForwardedRef<HTMLParagraphElement>} {...sharedProps}>
            {inner}
          </p>
        );
      default:
        return (
          <span ref={ref as React.ForwardedRef<HTMLSpanElement>} {...sharedProps}>
            {inner}
          </span>
        );
    }
  },
);
MatrixText.displayName = "MatrixText";
