import {
  applyThemePresetToCss,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isDefaultThemeConfig,
  isValidHexColor,
  NAMED_THEME_PRESETS,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_DENSITIES,
  THEME_FONTS,
  THEME_RADII,
  type ThemeAccentId,
  type ThemeBaseId,
  type ThemeDensityId,
  type ThemeFontId,
  type ThemePolarity,
  type ThemePresetConfig,
  type ThemeRadiusId,
} from "../../../registry/src/theme-presets";
import type { UsalytThemeConfig } from "./config";

export {
  applyThemePresetToCss,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isDefaultThemeConfig,
  NAMED_THEME_PRESETS,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_DENSITIES,
  THEME_FONTS,
  THEME_RADII,
  type ThemePresetConfig,
};

export interface ThemeFlagInput {
  preset?: string;
  base?: string;
  accent?: string;
  radius?: string;
  density?: string;
  font?: string;
  mode?: string;
}

export class ThemeOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ThemeOptionError";
  }
}

export function hasThemeFlags(flags: ThemeFlagInput): boolean {
  return Boolean(
    flags.preset ||
      flags.base ||
      flags.accent ||
      flags.radius ||
      flags.density ||
      flags.font ||
      flags.mode
  );
}

export function resolveThemeFromFlags(
  flags: ThemeFlagInput,
  startingConfig: ThemePresetConfig = DEFAULT_THEME_CONFIG
): ThemePresetConfig {
  let resolved: ThemePresetConfig = { ...startingConfig };

  if (flags.preset) {
    const trimmed = flags.preset.trim();
    const isQueryOrUrl = trimmed.includes("=") || trimmed.includes("?");
    const isKnownNamed = NAMED_THEME_PRESETS.some(
      (p) => p.id.toLowerCase() === trimmed.toLowerCase()
    );
    if (!isQueryOrUrl && !isKnownNamed) {
      const available = NAMED_THEME_PRESETS.map((p) => p.id).join(", ");
      throw new ThemeOptionError(
        `Unknown theme preset "${trimmed}". Available presets: ${available} (or pass a query/URL from the Theme Studio).`
      );
    }
    resolved = decodeThemePreset(trimmed);
  }

  if (flags.base) {
    if (!(flags.base in THEME_BASES)) {
      throw new ThemeOptionError(
        `Invalid --base "${flags.base}". Choose one of: ${Object.keys(THEME_BASES).join(", ")}.`
      );
    }
    resolved.base = flags.base as ThemeBaseId;
  }

  if (flags.accent) {
    const raw = flags.accent.trim();
    if (raw in THEME_ACCENTS) {
      resolved.accent = raw as ThemeAccentId;
    } else if (isValidHexColor(raw)) {
      resolved.accent = raw.toLowerCase();
    } else if (isValidHexColor(`#${raw}`)) {
      resolved.accent = `#${raw.toLowerCase()}`;
    } else {
      throw new ThemeOptionError(
        `Invalid --accent "${raw}". Use one of (${Object.keys(THEME_ACCENTS).join(", ")}) or a 6-digit hex color like #5e6ad2.`
      );
    }
  }

  if (flags.radius) {
    if (!(flags.radius in THEME_RADII)) {
      throw new ThemeOptionError(
        `Invalid --radius "${flags.radius}". Choose one of: ${Object.keys(THEME_RADII).join(", ")}.`
      );
    }
    resolved.radius = flags.radius as ThemeRadiusId;
  }

  if (flags.density) {
    if (!(flags.density in THEME_DENSITIES)) {
      throw new ThemeOptionError(
        `Invalid --density "${flags.density}". Choose one of: ${Object.keys(THEME_DENSITIES).join(", ")}.`
      );
    }
    resolved.density = flags.density as ThemeDensityId;
  }

  if (flags.font) {
    if (!(flags.font in THEME_FONTS)) {
      throw new ThemeOptionError(
        `Invalid --font "${flags.font}". Choose one of: ${Object.keys(THEME_FONTS).join(", ")}.`
      );
    }
    resolved.font = flags.font as ThemeFontId;
  }

  if (flags.mode) {
    if (flags.mode !== "dark" && flags.mode !== "light") {
      throw new ThemeOptionError(
        `Invalid --mode "${flags.mode}". Choose "dark" or "light".`
      );
    }
    resolved.defaultMode = flags.mode as ThemePolarity;
  }

  return resolved;
}

export function toUsalytThemeConfig(config: ThemePresetConfig): UsalytThemeConfig {
  return {
    preset: encodeThemePreset(config),
    base: config.base,
    accent: config.accent,
    radius: config.radius,
    density: config.density,
    font: config.font,
    defaultMode: config.defaultMode,
  };
}
