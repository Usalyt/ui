import * as React from "react";
import { ColorPaletteSheet } from "@usalyt/ui";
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
 * Theme-aware adapter that binds `@usalyt/registry` theme presets directly to
 * the reusable `@usalyt/ui` `ColorPaletteSheet` block.
 */
export function PaletteSpecSheet({
  config,
  previewMode,
  onDensityChange,
}: PaletteSpecSheetProps) {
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

  return (
    <ColorPaletteSheet
      surfaceSteps={[
        { name: "Canvas", hex: surface.canvas },
        { name: "Step 1", hex: surface.surface1 },
        { name: "Step 2", hex: surface.surface2 },
        { name: "Step 3", hex: surface.surface3 },
      ]}
      interactionStates={[
        {
          label: "Rest",
          background: accent.primary,
          foreground: accent.primaryForeground,
        },
        {
          label: "Hover",
          background: accent.primaryHover,
          foreground: accent.primaryForeground,
        },
        {
          label: "Focus",
          background: accent.primaryFocus,
          foreground: accent.primaryForeground,
        },
      ]}
      metrics={[
        {
          label: accent.contrast >= 4.5 ? "WCAG AA" : "Low contrast",
          value: `${accent.contrast.toFixed(1)}:1`,
        },
        { label: "Base radius", value: `${radiusSpec.basePx}px` },
        { label: "Spacing unit", value: vars["--spacing"] },
      ]}
      densityOptions={[
        { id: "compact", label: "90%", fillPercent: 34 },
        { id: "default", label: "100%", fillPercent: 66 },
        { id: "comfortable", label: "110%", fillPercent: 100 },
      ]}
      activeDensityId={config.density}
      onDensityChange={
        onDensityChange
          ? (id) => onDensityChange(id as ThemeDensityId)
          : undefined
      }
      profileTags={[
        baseSpec.label,
        previewMode === "dark" ? "Dark canvas" : "Light canvas",
        `${radiusSpec.basePx}px radius`,
        `${densitySpec.percent}% density`,
        fontSpec.label,
      ]}
      swatches={[
        { label: "Canvas", hex: surface.canvas },
        { label: "Surface", hex: surface.surface1 },
        { label: "Border", hex: surface.hairline },
        { label: "Muted", hex: surface.inkSubtle },
        { label: "Ink", hex: surface.ink },
        { label: "Accent", hex: accent.primary },
      ]}
      accentColor={accent.primary}
      sampleRadius={radiusSpec.scale.md}
    />
  );
}
