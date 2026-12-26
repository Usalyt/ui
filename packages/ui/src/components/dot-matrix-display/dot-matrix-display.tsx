"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

export type DotMatrixPresetGlyph =
  | "pulse"
  | "signal"
  | "arrow-up"
  | "arrow-down"
  | "battery"
  | "clock";

export type DotMatrixDotShape = "circle" | "square";

/** 5×7 dot-matrix character bitmaps (7 rows of 5 columns). */
export const DOT_MATRIX_GLYPHS: Record<string, readonly string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11100", "10010", "10001", "10001", "10001", "10010", "11100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

/** Preset 5×7 hardware mini-glyph matrices. */
export const DOT_MATRIX_PRESETS: Record<DotMatrixPresetGlyph, readonly string[]> = {
  pulse: ["00000", "00100", "00100", "11011", "00010", "00010", "00000"],
  signal: ["00001", "00001", "00011", "00011", "00111", "01111", "11111"],
  "arrow-up": ["00100", "01110", "10101", "00100", "00100", "00100", "00100"],
  "arrow-down": ["00100", "00100", "00100", "00100", "10101", "01110", "00100"],
  battery: ["01110", "11111", "10001", "11111", "11111", "11111", "11111"],
  clock: ["01110", "10101", "10101", "10111", "10001", "10001", "01110"],
};

const UNKNOWN_GLYPH: readonly string[] = [
  "01110",
  "10001",
  "00010",
  "00100",
  "00100",
  "00000",
  "00100",
];

const dotMatrixToneVariants = cva("inline-flex items-center align-middle", {
  variants: {
    tone: {
      default: "text-current",
      primary: "text-primary",
      success: "text-pulse-green",
      warning: "text-amber-signal",
      danger: "text-destructive",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export interface DotMatrixDisplayProps
  extends
    Omit<React.HTMLAttributes<HTMLSpanElement>, "children">,
    VariantProps<typeof dotMatrixToneVariants> {
  /** Text, digits, time, or telemetry symbols rendered in 5×7 dot-matrix glyphs. */
  value?: string | number;
  /** Optional preset 5×7 hardware mini-glyph (rendered standalone or before `value`). */
  glyph?: DotMatrixPresetGlyph;
  /** Geometry of individual matrix dots. */
  dotShape?: DotMatrixDotShape;
  /** Diameter/width of each dot in SVG user units. */
  dotSize?: number;
  /** Spacing between adjacent dots in SVG user units. */
  gap?: number;
  /** Horizontal spacing between characters in SVG user units. */
  glyphGap?: number;
  /** Opacity applied to inactive matrix dots (0–1). */
  inactiveOpacity?: number;
  /** Enables subtle CSS-only column wave animation (paused under prefers-reduced-motion). */
  wave?: boolean;
  /** Accessible screen-reader readout override. Defaults to `value` or `glyph`. */
  label?: string;
}

export const DotMatrixDisplay = React.forwardRef<HTMLSpanElement, DotMatrixDisplayProps>(
  (
    {
      value,
      glyph,
      dotShape = "circle",
      dotSize = 3,
      gap = 1.5,
      glyphGap = 4,
      inactiveOpacity = 0.14,
      tone = "default",
      wave = false,
      label,
      className,
      ...props
    },
    ref,
  ) => {
    const matrices = React.useMemo(() => {
      const list: { id: string; rows: readonly string[] }[] = [];

      if (glyph && DOT_MATRIX_PRESETS[glyph]) {
        list.push({ id: `preset-${glyph}`, rows: DOT_MATRIX_PRESETS[glyph] });
      }

      if (value !== undefined && value !== null) {
        const chars = Array.from(String(value).toUpperCase());
        chars.forEach((ch, i) => {
          list.push({
            id: `char-${i}-${ch}`,
            rows: DOT_MATRIX_GLYPHS[ch] ?? UNKNOWN_GLYPH,
          });
        });
      }

      return list;
    }, [glyph, value]);

    const colsPerGlyph = 5;
    const rowsPerGlyph = 7;
    const step = dotSize + gap;
    const glyphWidth = colsPerGlyph * dotSize + (colsPerGlyph - 1) * gap;
    const totalHeight = rowsPerGlyph * dotSize + (rowsPerGlyph - 1) * gap;
    const totalWidth =
      matrices.length > 0
        ? matrices.length * glyphWidth + (matrices.length - 1) * glyphGap
        : glyphWidth;

    const clampedInactiveOpacity = Math.min(1, Math.max(0, inactiveOpacity));
    const accessibleReadout =
      label ??
      (value !== undefined && value !== null && String(value).length > 0
        ? String(value)
        : (glyph ?? ""));

    return (
      <span
        ref={ref}
        data-slot="dot-matrix-display"
        data-shape={dotShape}
        data-tone={tone ?? "default"}
        data-wave={wave ? "true" : undefined}
        className={cn(dotMatrixToneVariants({ tone }), className)}
        {...props}
      >
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${totalWidth} ${totalHeight}`}
          width={totalWidth}
          height={totalHeight}
          className="block max-w-full overflow-visible"
        >
          {matrices.map((matrix, glyphIndex) => {
            const offsetX = glyphIndex * (glyphWidth + glyphGap);

            return (
              <g key={matrix.id} transform={`translate(${offsetX}, 0)`}>
                {matrix.rows.map((row, rowIndex) =>
                  Array.from(row).map((cell, colIndex) => {
                    const isActive = cell === "1";
                    const x = colIndex * step;
                    const y = rowIndex * step;
                    const globalCol = glyphIndex * colsPerGlyph + colIndex;
                    const waveStyle =
                      wave && isActive
                        ? { animationDelay: `${(globalCol % 12) * 75}ms` }
                        : undefined;
                    const dotClassName = cn(
                      "fill-current",
                      wave &&
                        isActive &&
                        "[transform-box:fill-box] origin-center animate-dot-wave motion-reduce:animate-none",
                    );

                    if (dotShape === "square") {
                      return (
                        <rect
                          key={`${rowIndex}-${colIndex}`}
                          x={x}
                          y={y}
                          width={dotSize}
                          height={dotSize}
                          rx={dotSize * 0.16}
                          fillOpacity={isActive ? 1 : clampedInactiveOpacity}
                          data-dot-active={isActive ? "true" : "false"}
                          className={dotClassName}
                          style={waveStyle}
                        />
                      );
                    }

                    return (
                      <circle
                        key={`${rowIndex}-${colIndex}`}
                        cx={x + dotSize / 2}
                        cy={y + dotSize / 2}
                        r={dotSize / 2}
                        fillOpacity={isActive ? 1 : clampedInactiveOpacity}
                        data-dot-active={isActive ? "true" : "false"}
                        className={dotClassName}
                        style={waveStyle}
                      />
                    );
                  }),
                )}
              </g>
            );
          })}
        </svg>
        <span className="sr-only">{accessibleReadout}</span>
      </span>
    );
  },
);
DotMatrixDisplay.displayName = "DotMatrixDisplay";
