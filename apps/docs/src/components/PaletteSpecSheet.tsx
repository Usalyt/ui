import * as React from "react";
import { Check } from "lucide-react";
import {
  buildScopedThemeVars,
  resolveAccentTokens,
  THEME_BASES,
  THEME_DENSITIES,
  THEME_FONTS,
  THEME_RADII,
  type ThemeDensityId,
  type ThemePolarity,
  type ThemePresetConfig,
} from "../../../../packages/registry/src/theme-presets";

interface PaletteSpecSheetProps {
  config: ThemePresetConfig;
  previewMode: ThemePolarity;
  onDensityChange?: (density: ThemeDensityId) => void;
}

/**
 * Editorial concept & color palette sheet inspired by Bauhaus specification
 * boards: crisp 1px horizontal/vertical hairlines, circular color swatches with
 * uppercase hex codes below each dot, surface ladder progression, and density
 * gauge — all in English.
 */
export function PaletteSpecSheet({
  config,
  previewMode,
  onDensityChange,
}: PaletteSpecSheetProps) {
  const [copiedHex, setCopiedHex] = React.useState<string | null>(null);

  const vars = React.useMemo(
    () => buildScopedThemeVars(config, previewMode),
    [config, previewMode]
  );
  const accent = React.useMemo(
    () => resolveAccentTokens(config.accent, previewMode),
    [config.accent, previewMode]
  );
  const baseSpec = THEME_BASES[config.base] ?? THEME_BASES.linear;
  const surface = baseSpec[previewMode];
  const radiusSpec = THEME_RADII[config.radius] ?? THEME_RADII.md;
  const densitySpec = THEME_DENSITIES[config.density] ?? THEME_DENSITIES.default;
  const fontSpec = THEME_FONTS[config.font] ?? THEME_FONTS.inter;

  const paletteSwatches = [
    { label: "Canvas", hex: surface.canvas },
    { label: "Surface", hex: surface.surface1 },
    { label: "Border", hex: surface.hairline },
    { label: "Muted", hex: surface.inkSubtle },
    { label: "Ink", hex: surface.ink },
    { label: "Accent", hex: accent.primary },
  ];

  const keywords = [
    baseSpec.label,
    previewMode === "dark" ? "Dark canvas" : "Light canvas",
    `${radiusSpec.basePx}px radius`,
    `${densitySpec.percent}% density`,
    fontSpec.label,
  ];

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex((curr) => (curr === hex ? null : curr)), 1500);
    } catch {
      // Ignore if clipboard API is unavailable.
    }
  };

  return (
    <section
      aria-label="Generated theme specification and color palette"
      className="w-full border-y border-border py-8"
    >
      {/* Top 3-column architectural breakdown */}
      <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
        {/* Column 1: Surface Ladder */}
        <div className="space-y-4 md:pr-8">
          <div className="text-xs font-medium tracking-wide text-muted-foreground">
            SURFACE LADDER
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { name: "Canvas", hex: surface.canvas },
              { name: "Step 1", hex: surface.surface1 },
              { name: "Step 2", hex: surface.surface2 },
              { name: "Step 3", hex: surface.surface3 },
            ].map((step) => (
              <div key={step.name} className="space-y-2 text-center">
                <div
                  className="h-10 w-full rounded-md border border-border"
                  style={{ backgroundColor: step.hex }}
                />
                <div className="text-[11px] font-medium text-foreground">
                  {step.name}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2: Interactive State Ramp */}
        <div className="space-y-4 md:px-8">
          <div className="text-xs font-medium tracking-wide text-muted-foreground">
            INTERACTION STATES
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            {[
              { label: "Rest", bg: accent.primary, fg: accent.primaryForeground },
              { label: "Hover", bg: accent.primaryHover, fg: accent.primaryForeground },
              { label: "Focus", bg: accent.primaryFocus, fg: accent.primaryForeground },
            ].map((state, idx) => (
              <React.Fragment key={state.label}>
                <div className="flex flex-1 flex-col items-center gap-2">
                  <span
                    className="inline-flex h-9 w-full items-center justify-center border border-border/30 px-2.5 text-xs font-medium"
                    style={{
                      backgroundColor: state.bg,
                      color: state.fg,
                      borderRadius: radiusSpec.scale.md,
                    }}
                  >
                    {state.label}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-muted-foreground">
                    {state.bg.replace("#", "")}
                  </span>
                </div>
                {idx < 2 && (
                  <span aria-hidden="true" className="pb-5 text-xs text-muted-foreground">
                    →
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Column 3: Accessibility & Geometry Metrics */}
        <div className="space-y-4 md:pl-8">
          <div className="text-xs font-medium tracking-wide text-muted-foreground">
            TOKEN METRICS
          </div>
          <div className="grid grid-cols-3 gap-3 pt-1 text-center">
            <div className="space-y-1">
              <div className="font-mono text-base font-semibold text-foreground tabular-nums">
                {accent.contrast.toFixed(1)}:1
              </div>
              <div className="text-[11px] text-muted-foreground">
                {accent.contrast >= 4.5 ? "WCAG AA" : "Low contrast"}
              </div>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-base font-semibold text-foreground tabular-nums">
                {radiusSpec.basePx}px
              </div>
              <div className="text-[11px] text-muted-foreground">Base radius</div>
            </div>
            <div className="space-y-1">
              <div className="font-mono text-base font-semibold text-foreground tabular-nums">
                {vars["--spacing"]}
              </div>
              <div className="text-[11px] text-muted-foreground">Spacing unit</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-column Bauhaus spec row: Density Gauge + Keywords & Circular Color Palette */}
      <div className="grid grid-cols-1 gap-8 border-t border-border pt-8 md:grid-cols-12 md:gap-0 md:divide-x md:divide-border">
        {/* Left: Density Gauge (mirrors Weight Gauge visual progression) */}
        <div className="space-y-4 md:col-span-5 md:pr-8">
          <div className="text-xs font-medium tracking-wide text-muted-foreground">
            SPACING DENSITY GAUGE
          </div>
          <div className="flex items-center justify-between gap-2 pt-2">
            {(
              [
                { id: "compact" as const, label: "90%", fill: "34%" },
                { id: "default" as const, label: "100%", fill: "66%" },
                { id: "comfortable" as const, label: "110%", fill: "100%" },
              ] as const
            ).map((step, idx) => {
              const active = config.density === step.id;
              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    disabled={!onDensityChange}
                    onClick={() => onDensityChange?.(step.id)}
                    className={`flex flex-1 flex-col items-center gap-2 rounded-md p-1.5 transition-colors ${
                      onDensityChange ? "cursor-pointer hover:bg-accent/50" : "cursor-default"
                    }`}
                  >
                    <div className="h-3.5 w-full overflow-hidden rounded-full border border-border bg-secondary">
                      <div
                        className="h-full rounded-full transition-[width,background-color] duration-200"
                        style={{
                          width: step.fill,
                          backgroundColor: active
                            ? accent.primary
                            : "var(--color-muted-foreground)",
                        }}
                      />
                    </div>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        active ? "font-semibold text-foreground" : "text-muted-foreground"
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                  {idx < 2 && (
                    <span aria-hidden="true" className="pb-5 text-xs text-muted-foreground">
                      →
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right: Keywords + Circular Color Palette with Hex Codes (Image 3 signature!) */}
        <div className="space-y-5 md:col-span-7 md:pl-8">
          <div className="space-y-2.5">
            <div className="text-xs font-medium tracking-wide text-muted-foreground">
              ACTIVE PROFILE
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {keywords.map((kw) => (
                <span
                  key={kw}
                  className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium tracking-wide text-muted-foreground">
                COLOR PALETTE
              </span>
              <span className="text-[11px] text-muted-foreground">
                Click any swatch to copy hex
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 sm:grid-cols-6">
              {paletteSwatches.map((swatch) => {
                const hexCode = swatch.hex.replace("#", "").toUpperCase();
                const isCopied = copiedHex === swatch.hex;
                return (
                  <button
                    key={swatch.label}
                    type="button"
                    onClick={() => handleCopyHex(swatch.hex)}
                    title={`Copy ${swatch.label} (${swatch.hex})`}
                    className="group flex flex-col items-center gap-2 rounded-md p-1 text-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className="relative flex h-12 w-12 items-center justify-center rounded-full border border-border/80 transition-shadow group-hover:ring-2 group-hover:ring-ring"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      {isCopied && (
                        <Check className="h-4 w-4 text-white drop-shadow" />
                      )}
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-mono text-[11px] font-medium tracking-wide text-foreground tabular-nums">
                        {isCopied ? "COPIED" : hexCode}
                      </div>
                      <div className="text-[10px] text-muted-foreground">
                        {swatch.label}
                      </div>
                    </div>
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
