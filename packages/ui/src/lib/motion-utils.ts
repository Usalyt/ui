"use client";

import * as React from "react";

/**
 * Calibrated easing curves aligned with Usalyt's CSS motion tokens
 * (`--ease-out-expo`, `--ease-mechanical`, `--ease-snappy`).
 */
export const MOTION_EASING = {
  outExpo: "cubic-bezier(0.22, 1, 0.36, 1)",
  mechanical: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  snappy: "cubic-bezier(0.25, 1, 0.5, 1)",
  linear: "linear",
} as const;

export type MotionEasing = keyof typeof MOTION_EASING;

/**
 * CSS custom-property easing expressions with safe cubic-bezier fallbacks so
 * theme overrides propagate automatically while remaining standalone copy-pasteable.
 */
export const MOTION_EASING_VAR = {
  outExpo: `var(--ease-out-expo, ${MOTION_EASING.outExpo})`,
  mechanical: `var(--ease-mechanical, ${MOTION_EASING.mechanical})`,
  snappy: `var(--ease-snappy, ${MOTION_EASING.snappy})`,
  linear: MOTION_EASING.linear,
} as const;

/**
 * Standard motion duration presets in milliseconds.
 */
export const MOTION_DURATION = {
  instant: 80,
  fast: 150,
  normal: 220,
  slow: 350,
  deliberate: 700,
} as const;

export type MotionDuration = keyof typeof MOTION_DURATION;

/**
 * Clamps `value` to the inclusive range defined by `min` and `max`.
 * Handles inverted bounds defensively.
 */
export function clamp(value: number, min: number, max: number): number {
  const lower = Math.min(min, max);
  const upper = Math.max(min, max);
  if (Number.isNaN(value)) {
    return lower;
  }
  return Math.min(Math.max(value, lower), upper);
}

/**
 * Exponential ease-out curve for crisp, tactile deceleration.
 * Input `t` is clamped to `[0, 1]`.
 */
export function easeOutExpo(t: number): number {
  const progress = clamp(t, 0, 1);
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return 1 - Math.pow(2, -10 * progress);
}

/**
 * Cubic ease-out curve for smooth, restrained settling motion.
 * Input `t` is clamped to `[0, 1]`.
 */
export function easeOutCubic(t: number): number {
  const progress = clamp(t, 0, 1);
  return 1 - Math.pow(1 - progress, 3);
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function getReducedMotionMediaQuery(): MediaQueryList | null {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return null;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY) ?? null;
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const mediaQuery = getReducedMotionMediaQuery();
  if (!mediaQuery) {
    return () => {};
  }

  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", onStoreChange);
    return () => {
      mediaQuery.removeEventListener("change", onStoreChange);
    };
  }

  if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(onStoreChange);
    return () => {
      mediaQuery.removeListener(onStoreChange);
    };
  }

  return () => {};
}

function getReducedMotionSnapshot(): boolean {
  return getReducedMotionMediaQuery()?.matches ?? false;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

/**
 * SSR-safe hook that subscribes to `(prefers-reduced-motion: reduce)` and
 * cleans up its media-query listener on unmount.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );
}
