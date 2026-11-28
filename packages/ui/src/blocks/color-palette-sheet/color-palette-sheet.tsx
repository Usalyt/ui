"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "../../lib/utils";

export interface PaletteSurfaceStep {
  name: string;
  hex: string;
}

export interface PaletteInteractionState {
  label: string;
  background: string;
  foreground: string;
}

export interface PaletteMetric {
  label: string;
  value: string;
}

export interface PaletteDensityOption {
  id: string;
  label: string;
  fillPercent: number;
}

export interface PaletteSwatchItem {
  label: string;
  hex: string;
}

export interface ColorPaletteSheetProps {
  surfaceSteps: PaletteSurfaceStep[];
  interactionStates: PaletteInteractionState[];
  metrics: PaletteMetric[];
  densityOptions: PaletteDensityOption[];
  activeDensityId: string;
  onDensityChange?: (id: string) => void;
  profileTags: string[];
  swatches: PaletteSwatchItem[];
  accentColor?: string;
  sampleRadius?: string;
  copyHint?: string;
  className?: string;
}

export function ColorPaletteSheet({
  surfaceSteps,
  interactionStates,
  metrics,
  densityOptions,
  activeDensityId,
  onDensityChange,
  profileTags,
  swatches,
  accentColor = "var(--color-primary)",
  sampleRadius = "var(--radius-md)",
  copyHint = "Click any swatch to copy hex",
  className,
}: ColorPaletteSheetProps) {
  const [copiedHex, setCopiedHex] = React.useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(
        () => setCopiedHex((curr) => (curr === hex ? null : curr)),
        1500
      );
    } catch {
      // Clipboard API unavailable in non-secure contexts.
    }
  };

  return (
    <section
      aria-label="Theme specification and color palette"
      className={cn(
        "@container w-full border-y border-border py-10 sm:py-12",
        className
      )}
    >
      {/* Top 3-Column Specification Breakdown (container-responsive) */}
      <div className="grid grid-cols-1 gap-10 pb-10 @[52rem]:grid-cols-3 @[52rem]:gap-0 @[52rem]:divide-x @[52rem]:divide-border">
        {/* Column 1: Surface Ladder */}
        <div className="flex flex-col gap-5 @[52rem]:pr-10">
          <div className="text-xs font-medium text-muted-foreground">
            Surface ladder
          </div>
          <div className="grid grid-cols-4 gap-3">
            {surfaceSteps.map((step) => (
              <div key={step.name} className="flex flex-col gap-2.5 text-center">
                <div
                  className="h-12 w-full rounded-md border border-border"
                  style={{ backgroundColor: step.hex }}
                />
                <div className="text-xs font-medium text-foreground">
                  {step.name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Interaction States */}
        <div className="flex flex-col gap-5 @[52rem]:px-10">
          <div className="text-xs font-medium text-muted-foreground">
            Interaction states
          </div>
          <div className="flex items-center justify-between gap-2.5 pt-1">
            {interactionStates.map((state, idx) => (
              <React.Fragment key={state.label}>
                <div className="flex flex-1 flex-col items-center gap-2.5">
                  <span
                    className="inline-flex h-10 w-full items-center justify-center border border-border/30 px-3 text-xs font-medium"
                    style={{
                      backgroundColor: state.background,
                      color: state.foreground,
                      borderRadius: sampleRadius,
                    }}
                  >
                    {state.label}
                  </span>
                  <span className="font-mono text-[11px] uppercase text-muted-foreground">
                    {state.background.replace("#", "")}
                  </span>
                </div>
                {idx < interactionStates.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pb-6 text-xs text-muted-foreground"
                  >
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Column 3: Token Metrics */}
        <div className="flex flex-col gap-5 @[52rem]:pl-10">
          <div className="text-xs font-medium text-muted-foreground">
            Token metrics
          </div>
          <div className="grid grid-cols-3 gap-4 pt-1 text-center">
            {metrics.map((metric) => (
              <div key={metric.label} className="flex flex-col gap-1.5">
                <div className="font-mono text-lg font-semibold text-foreground tabular-nums">
                  {metric.value}
                </div>
                <div className="text-xs text-muted-foreground">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Row: Density Gauge + Active Profile & Circular Color Palette */}
      <div className="grid grid-cols-1 gap-10 border-t border-border pt-10 @[52rem]:grid-cols-12 @[52rem]:gap-0 @[52rem]:divide-x @[52rem]:divide-border">
        {/* Left: Spacing Density Gauge */}
        <div className="flex flex-col gap-5 @[52rem]:col-span-5 @[52rem]:pr-10">
          <div className="text-xs font-medium text-muted-foreground">
            Spacing density gauge
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            {densityOptions.map((step, idx) => {
              const active = activeDensityId === step.id;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    disabled={!onDensityChange}
                    aria-pressed={active}
                    onClick={() => onDensityChange?.(step.id)}
                    className={cn(
                      "flex flex-1 flex-col items-center gap-3 rounded-lg p-2 transition-colors duration-150",
                      onDensityChange
                        ? "cursor-pointer hover:bg-accent/50"
                        : "cursor-default"
                    )}
                  >
                    <div className="h-3.5 w-full overflow-hidden rounded-full border border-border bg-secondary">
                      <div
                        className="h-full rounded-full transition-[width,background-color] duration-200"
                        style={{
                          width: `${step.fillPercent}%`,
                          backgroundColor: active
                            ? accentColor
                            : "var(--color-muted-foreground)",
                        }}
                      />
                    </div>
                    <span
                      className={cn(
                        "font-mono text-xs tabular-nums",
                        active
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground"
                      )}
                    >
                      {step.label}
                    </span>
                  </button>
                  {idx < densityOptions.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="pb-6 text-xs text-muted-foreground"
                    >
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right: Active Profile + Circular Color Palette with Hex Codes */}
        <div className="flex flex-col gap-8 @[52rem]:col-span-7 @[52rem]:pl-10">
          <div className="flex flex-col gap-3">
            <div className="text-xs font-medium text-muted-foreground">
              Active profile
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {profileTags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Color palette
              </span>
              <span className="text-xs text-muted-foreground">{copyHint}</span>
            </div>

            <div className="grid grid-cols-3 gap-5 @[34rem]:grid-cols-6">
              {swatches.map((swatch) => {
                const hexCode = swatch.hex.replace("#", "").toUpperCase();
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.label}
                    type="button"
                    onClick={() => handleCopyHex(swatch.hex)}
                    title={`Copy ${swatch.label}: ${swatch.hex}`}
                    className="group flex flex-col items-center gap-2.5 text-center cursor-pointer"
                  >
                    <span
                      className="relative flex h-14 w-14 items-center justify-center rounded-full border border-border shadow-xs transition-transform duration-150 group-hover:scale-105"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isCopied && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-foreground">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-xs font-medium uppercase tracking-wide text-foreground tabular-nums">
                      {isCopied ? "COPIED" : hexCode}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {swatch.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
