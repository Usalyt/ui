import {
  applyThemePresetToCss,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isDefaultThemeConfig,
  isValidHexColor,
  NAMED_THEME_PRESETS,
  resolveThemePreset,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_BORDER_STYLES,
  THEME_DENSITIES,
  THEME_DISPLAY_FONTS,
  THEME_FONTS,
  THEME_MOTIONS,
  THEME_RADII,
  THEME_SURFACE_PATTERNS,
  type ThemeAccentId,
  type ThemeBaseId,
  type ThemeBorderStyleId,
  type ThemeDensityId,
  type ThemeDisplayFontId,
  type ThemeFontId,
  type ThemeMotionId,
  type ThemePolarity,
  type ThemePresetConfig,
  type ThemeRadiusId,
  type ThemeSurfacePatternId,
} from "@usalyt/registry/theme-presets";
import type { UsalytConfig, UsalytThemeConfig } from "./config";

export {
  applyThemePresetToCss,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isDefaultThemeConfig,
  NAMED_THEME_PRESETS,
  resolveThemePreset,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_BORDER_STYLES,
  THEME_DENSITIES,
  THEME_DISPLAY_FONTS,
  THEME_FONTS,
  THEME_MOTIONS,
  THEME_RADII,
  THEME_SURFACE_PATTERNS,
  type ThemePresetConfig,
};

export interface ThemeFlagInput {
  preset?: string;
  fromUrl?: string;
  base?: string;
  accent?: string;
  radius?: string;
  density?: string;
  font?: string;
  mode?: string;
  displayFont?: string;
  borderStyle?: string;
  surfacePattern?: string;
  motion?: string;
}

export class ThemeOptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ThemeOptionError";
  }
}

const RECOGNIZED_URL_PARAMS = new Set([
  "preset",
  "base",
  "accent",
  "radius",
  "density",
  "font",
  "mode",
  "displayFont",
  "display-font",
  "borderStyle",
  "border-style",
  "surfacePattern",
  "surface-pattern",
  "motion",
  "success",
  "warning",
  "danger",
  "info",
]);

const KNOWN_PRESET_ALIASES = new Set([
  "rams",
  "rams-dark",
  ...NAMED_THEME_PRESETS.map((p) => p.id.toLowerCase()),
]);

const URL_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

const hasOwn = <T extends object>(obj: T, key: string): key is Extract<keyof T, string> =>
  Object.hasOwn(obj, key);

export function hasThemeFlags(flags: ThemeFlagInput): boolean {
  return Boolean(
    flags.preset ||
    flags.fromUrl ||
    flags.base ||
    flags.accent ||
    flags.radius ||
    flags.density ||
    flags.font ||
    flags.mode ||
    flags.displayFont ||
    flags.borderStyle ||
    flags.surfacePattern ||
    flags.motion,
  );
}

function validateThemeQueryParams(params: URLSearchParams): void {
  let recognizedCount = 0;
  for (const key of params.keys()) {
    if (RECOGNIZED_URL_PARAMS.has(key)) {
      recognizedCount += 1;
    }
  }
  if (recognizedCount === 0) {
    throw new ThemeOptionError(
      "Theme URL does not contain any recognized theme parameters (e.g. preset, base, accent, radius, density, font, mode, displayFont, borderStyle, surfacePattern, motion).",
    );
  }

  const preset = params.get("preset");
  if (preset !== null && !KNOWN_PRESET_ALIASES.has(preset.toLowerCase())) {
    const available = NAMED_THEME_PRESETS.map((p) => p.id).join(", ");
    throw new ThemeOptionError(
      `Invalid preset "${preset}" in theme URL. Available presets: ${available}.`,
    );
  }

  const base = params.get("base");
  if (base !== null) {
    const normalized = base.toLowerCase();
    if (normalized !== "rams" && !hasOwn(THEME_BASES, normalized)) {
      throw new ThemeOptionError(
        `Invalid base "${base}" in theme URL. Choose one of: ${Object.keys(THEME_BASES).join(", ")}.`,
      );
    }
  }

  const accent = params.get("accent");
  if (accent !== null) {
    const raw = accent.trim();
    if (!hasOwn(THEME_ACCENTS, raw) && !isValidHexColor(raw) && !isValidHexColor(`#${raw}`)) {
      throw new ThemeOptionError(
        `Invalid accent "${accent}" in theme URL. Use one of (${Object.keys(THEME_ACCENTS).join(", ")}) or a 6-digit hex color.`,
      );
    }
  }

  const radius = params.get("radius");
  if (radius !== null && !hasOwn(THEME_RADII, radius)) {
    throw new ThemeOptionError(
      `Invalid radius "${radius}" in theme URL. Choose one of: ${Object.keys(THEME_RADII).join(", ")}.`,
    );
  }

  const density = params.get("density");
  if (density !== null && !hasOwn(THEME_DENSITIES, density)) {
    throw new ThemeOptionError(
      `Invalid density "${density}" in theme URL. Choose one of: ${Object.keys(THEME_DENSITIES).join(", ")}.`,
    );
  }

  const font = params.get("font");
  if (font !== null && !hasOwn(THEME_FONTS, font)) {
    throw new ThemeOptionError(
      `Invalid font "${font}" in theme URL. Choose one of: ${Object.keys(THEME_FONTS).join(", ")}.`,
    );
  }

  const mode = params.get("mode");
  if (mode !== null && mode !== "dark" && mode !== "light") {
    throw new ThemeOptionError(`Invalid mode "${mode}" in theme URL. Choose "dark" or "light".`);
  }

  const displayFont = params.get("displayFont") ?? params.get("display-font");
  if (displayFont !== null && !hasOwn(THEME_DISPLAY_FONTS, displayFont.toLowerCase())) {
    throw new ThemeOptionError(
      `Invalid displayFont "${displayFont}" in theme URL. Choose one of: ${Object.keys(THEME_DISPLAY_FONTS).join(", ")}.`,
    );
  }

  const borderStyle = params.get("borderStyle") ?? params.get("border-style");
  if (borderStyle !== null && !hasOwn(THEME_BORDER_STYLES, borderStyle.toLowerCase())) {
    throw new ThemeOptionError(
      `Invalid borderStyle "${borderStyle}" in theme URL. Choose one of: ${Object.keys(THEME_BORDER_STYLES).join(", ")}.`,
    );
  }

  const surfacePattern = params.get("surfacePattern") ?? params.get("surface-pattern");
  if (surfacePattern !== null && !hasOwn(THEME_SURFACE_PATTERNS, surfacePattern.toLowerCase())) {
    throw new ThemeOptionError(
      `Invalid surfacePattern "${surfacePattern}" in theme URL. Choose one of: ${Object.keys(THEME_SURFACE_PATTERNS).join(", ")}.`,
    );
  }

  const motion = params.get("motion");
  if (motion !== null && !hasOwn(THEME_MOTIONS, motion.toLowerCase())) {
    throw new ThemeOptionError(
      `Invalid motion "${motion}" in theme URL. Choose one of: ${Object.keys(THEME_MOTIONS).join(", ")}.`,
    );
  }

  for (const key of ["success", "warning", "danger", "info"] as const) {
    const val = params.get(key);
    if (val !== null && !isValidHexColor(val) && !isValidHexColor(`#${val}`)) {
      throw new ThemeOptionError(
        `Invalid semantic color ${key}="${val}" in theme URL. Expected a 6-digit hex color.`,
      );
    }
  }
}

/**
 * Validate and decode a Theme Studio URL (`https://.../?base=...`) or query
 * string (`?base=...` / `base=...`) via `decodeThemePreset`.
 */
export function decodeValidatedThemeUrl(rawUrl: string): ThemePresetConfig {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new ThemeOptionError("--from-url requires a non-empty Theme Studio URL or query string.");
  }

  let queryString: string;
  if (URL_SCHEME_PATTERN.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new ThemeOptionError(`Invalid URL passed to --from-url: "${trimmed}".`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new ThemeOptionError(
        `Unsupported URL protocol "${parsed.protocol}" in --from-url. Use an http(s) Theme Studio URL or query string.`,
      );
    }
    if (!parsed.search || parsed.search === "?") {
      throw new ThemeOptionError(
        `Theme URL "${trimmed}" does not contain a query string (e.g. ?base=nothing&accent=nothing-red).`,
      );
    }
    queryString = parsed.search.slice(1);
  } else {
    const withoutHash = trimmed.split("#")[0] ?? "";
    const qIndex = withoutHash.indexOf("?");
    queryString = qIndex >= 0 ? withoutHash.slice(qIndex + 1) : withoutHash;
    if (!queryString.includes("=")) {
      throw new ThemeOptionError(
        `Invalid Theme Studio query "${trimmed}". Expected a URL or query string such as "base=nothing&accent=nothing-red".`,
      );
    }
  }

  const params = new URLSearchParams(queryString);
  validateThemeQueryParams(params);
  return decodeThemePreset(queryString);
}

export function resolveThemeFromFlags(
  flags: ThemeFlagInput,
  startingConfig: ThemePresetConfig = DEFAULT_THEME_CONFIG,
): ThemePresetConfig {
  if (flags.fromUrl && flags.preset) {
    throw new ThemeOptionError("Pass either --from-url or --preset, not both.");
  }

  let resolved: ThemePresetConfig = { ...startingConfig };

  if (flags.fromUrl) {
    resolved = decodeValidatedThemeUrl(flags.fromUrl);
  } else if (flags.preset) {
    const trimmed = flags.preset.trim();
    const isQueryOrUrl = trimmed.includes("=") || trimmed.includes("?");
    const isKnownNamed = KNOWN_PRESET_ALIASES.has(trimmed.toLowerCase());
    if (!isQueryOrUrl && !isKnownNamed) {
      const available = NAMED_THEME_PRESETS.map((p) => p.id).join(", ");
      throw new ThemeOptionError(
        `Unknown theme preset "${trimmed}". Available presets: ${available} (or pass a query/URL from the Theme Studio).`,
      );
    }
    resolved = isQueryOrUrl ? decodeValidatedThemeUrl(trimmed) : decodeThemePreset(trimmed);
  }

  if (flags.base) {
    if (!hasOwn(THEME_BASES, flags.base)) {
      throw new ThemeOptionError(
        `Invalid --base "${flags.base}". Choose one of: ${Object.keys(THEME_BASES).join(", ")}.`,
      );
    }
    resolved.base = flags.base as ThemeBaseId;
  }

  if (flags.accent) {
    const raw = flags.accent.trim();
    if (hasOwn(THEME_ACCENTS, raw)) {
      resolved.accent = raw as ThemeAccentId;
    } else if (isValidHexColor(raw)) {
      resolved.accent = raw.toLowerCase();
    } else if (isValidHexColor(`#${raw}`)) {
      resolved.accent = `#${raw.toLowerCase()}`;
    } else {
      throw new ThemeOptionError(
        `Invalid --accent "${raw}". Use one of (${Object.keys(THEME_ACCENTS).join(", ")}) or a 6-digit hex color like #5e6ad2.`,
      );
    }
  }

  if (flags.radius) {
    if (!hasOwn(THEME_RADII, flags.radius)) {
      throw new ThemeOptionError(
        `Invalid --radius "${flags.radius}". Choose one of: ${Object.keys(THEME_RADII).join(", ")}.`,
      );
    }
    resolved.radius = flags.radius as ThemeRadiusId;
  }

  if (flags.density) {
    if (!hasOwn(THEME_DENSITIES, flags.density)) {
      throw new ThemeOptionError(
        `Invalid --density "${flags.density}". Choose one of: ${Object.keys(THEME_DENSITIES).join(", ")}.`,
      );
    }
    resolved.density = flags.density as ThemeDensityId;
  }

  if (flags.font) {
    if (!hasOwn(THEME_FONTS, flags.font)) {
      throw new ThemeOptionError(
        `Invalid --font "${flags.font}". Choose one of: ${Object.keys(THEME_FONTS).join(", ")}.`,
      );
    }
    resolved.font = flags.font as ThemeFontId;
  }

  if (flags.mode) {
    if (flags.mode !== "dark" && flags.mode !== "light") {
      throw new ThemeOptionError(`Invalid --mode "${flags.mode}". Choose "dark" or "light".`);
    }
    resolved.defaultMode = flags.mode as ThemePolarity;
  }

  if (flags.displayFont) {
    const val = flags.displayFont.trim().toLowerCase();
    if (!hasOwn(THEME_DISPLAY_FONTS, val)) {
      throw new ThemeOptionError(
        `Invalid --display-font "${flags.displayFont}". Choose one of: ${Object.keys(THEME_DISPLAY_FONTS).join(", ")}.`,
      );
    }
    if (val === "inherit") {
      delete resolved.displayFont;
    } else {
      resolved.displayFont = val as ThemeDisplayFontId;
    }
  }

  if (flags.borderStyle) {
    const val = flags.borderStyle.trim().toLowerCase();
    if (!hasOwn(THEME_BORDER_STYLES, val)) {
      throw new ThemeOptionError(
        `Invalid --border-style "${flags.borderStyle}". Choose one of: ${Object.keys(THEME_BORDER_STYLES).join(", ")}.`,
      );
    }
    if (val === "hairline") {
      delete resolved.borderStyle;
    } else {
      resolved.borderStyle = val as ThemeBorderStyleId;
    }
  }

  if (flags.surfacePattern) {
    const val = flags.surfacePattern.trim().toLowerCase();
    if (!hasOwn(THEME_SURFACE_PATTERNS, val)) {
      throw new ThemeOptionError(
        `Invalid --surface-pattern "${flags.surfacePattern}". Choose one of: ${Object.keys(THEME_SURFACE_PATTERNS).join(", ")}.`,
      );
    }
    if (val === "none") {
      delete resolved.surfacePattern;
    } else {
      resolved.surfacePattern = val as ThemeSurfacePatternId;
    }
  }

  if (flags.motion) {
    const val = flags.motion.trim().toLowerCase();
    if (!hasOwn(THEME_MOTIONS, val)) {
      throw new ThemeOptionError(
        `Invalid --motion "${flags.motion}". Choose one of: ${Object.keys(THEME_MOTIONS).join(", ")}.`,
      );
    }
    if (val === "tactile") {
      delete resolved.motion;
    } else {
      resolved.motion = val as ThemeMotionId;
    }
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
    ...(config.displayFont && config.displayFont !== "inherit"
      ? { displayFont: config.displayFont }
      : {}),
    ...(config.borderStyle && config.borderStyle !== "hairline"
      ? { borderStyle: config.borderStyle }
      : {}),
    ...(config.surfacePattern && config.surfacePattern !== "none"
      ? { surfacePattern: config.surfacePattern }
      : {}),
    ...(config.motion && config.motion !== "tactile" ? { motion: config.motion } : {}),
  };
}

/** Resolve the persisted `usalyt.json` theme metadata into a full ThemePresetConfig. */
export function resolveConfigTheme(config: UsalytConfig): ThemePresetConfig | null {
  if (!config.theme) {
    return null;
  }
  const base = config.theme.preset
    ? decodeThemePreset(config.theme.preset)
    : { ...DEFAULT_THEME_CONFIG };
  return resolveThemePreset({
    ...base,
    ...(config.theme.base ? { base: config.theme.base as ThemeBaseId } : {}),
    ...(config.theme.accent ? { accent: config.theme.accent } : {}),
    ...(config.theme.radius ? { radius: config.theme.radius as ThemeRadiusId } : {}),
    ...(config.theme.density ? { density: config.theme.density as ThemeDensityId } : {}),
    ...(config.theme.font ? { font: config.theme.font as ThemeFontId } : {}),
    ...(config.theme.defaultMode === "dark" || config.theme.defaultMode === "light"
      ? { defaultMode: config.theme.defaultMode }
      : {}),
    ...(config.theme.displayFont
      ? { displayFont: config.theme.displayFont as ThemeDisplayFontId }
      : {}),
    ...(config.theme.borderStyle
      ? { borderStyle: config.theme.borderStyle as ThemeBorderStyleId }
      : {}),
    ...(config.theme.surfacePattern
      ? { surfacePattern: config.theme.surfacePattern as ThemeSurfacePatternId }
      : {}),
    ...(config.theme.motion ? { motion: config.theme.motion as ThemeMotionId } : {}),
  });
}
