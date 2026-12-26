export type ThemeBaseId = "graphite" | "linear" | "zinc" | "slate" | "stone" | "nothing";
export type ThemeAccentId =
  | "signal-orange"
  | "nothing-red"
  | "lavender"
  | "cobalt"
  | "emerald"
  | "amber"
  | "crimson"
  | "monochrome";
export type ThemeRadiusId = "none" | "sm" | "md" | "lg" | "xl";
export type ThemeDensityId = "compact" | "default" | "comfortable";
export type ThemeFontId = "inter" | "system" | "geist" | "jakarta";
export type ThemeDisplayFontId = "inherit" | "doto";
export type ThemeBorderStyleId = "hairline" | "crisp" | "stark";
export type ThemeSurfacePatternId = "none" | "dots" | "hatch" | "grid";
export type ThemeMotionId = "tactile" | "crisp" | "minimal" | "none";
export type ThemePolarity = "dark" | "light";
export type ThemeSemanticKey = "success" | "warning" | "danger" | "info";

export interface ThemeSemanticOverrides {
  success?: string;
  warning?: string;
  danger?: string;
  info?: string;
}

export interface ThemePresetConfig {
  base: ThemeBaseId;
  /** Either a built-in accent ID or a 6-digit hex color such as "#c83e0b". */
  accent: ThemeAccentId | string;
  radius: ThemeRadiusId;
  density: ThemeDensityId;
  font: ThemeFontId;
  defaultMode: ThemePolarity;
  /** Optional display font override (defaults to `"inherit"`). */
  displayFont?: ThemeDisplayFontId;
  /** Optional border and elevation treatment (defaults to `"hairline"`). */
  borderStyle?: ThemeBorderStyleId;
  /** Optional background surface texture pattern (defaults to `"none"`). */
  surfacePattern?: ThemeSurfacePatternId;
  /** Optional motion curve and duration profile (defaults to `"tactile"`). */
  motion?: ThemeMotionId;
  /** Optional custom hex overrides for semantic telemetry colors. */
  semantic?: ThemeSemanticOverrides;
}

export interface NamedThemePreset {
  id: string;
  label: string;
  description: string;
  config: ThemePresetConfig;
}

interface SurfacePalette {
  canvas: string;
  surface1: string;
  surface2: string;
  surface3: string;
  surface4: string;
  hairline: string;
  hairlineStrong: string;
  hairlineTertiary: string;
  ink: string;
  inkMuted: string;
  inkSubtle: string;
  inkTertiary: string;
  field: string;
}

export interface BaseSurfaceSpec {
  id: ThemeBaseId;
  label: string;
  dark: SurfacePalette;
  light: SurfacePalette;
}

export interface AccentSpec {
  id: ThemeAccentId;
  label: string;
  swatch: string;
  dark: {
    primary: string;
    primaryForeground: string;
    primaryHover: string;
    primaryFocus: string;
    ring: string;
  };
  light: {
    primary: string;
    primaryForeground: string;
    primaryHover: string;
    primaryFocus: string;
    ring: string;
  };
}

export interface RadiusSpec {
  id: ThemeRadiusId;
  label: string;
  basePx: number;
  scale: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
}

export interface DensitySpec {
  id: ThemeDensityId;
  label: string;
  percent: number;
  spacing: string;
}

export interface FontSpec {
  id: ThemeFontId;
  label: string;
  stack: string;
}

export interface DisplayFontSpec {
  id: ThemeDisplayFontId;
  label: string;
  stack: string;
}

export interface BorderStyleSpec {
  id: ThemeBorderStyleId;
  label: string;
  description: string;
}

export interface SurfacePatternSpec {
  id: ThemeSurfacePatternId;
  label: string;
  backgroundImage: string;
  backgroundSize?: string;
}

export interface MotionSpec {
  id: ThemeMotionId;
  label: string;
  durationEnter: string;
  durationExit: string;
  durationInstant: string;
  durationFast: string;
  durationNormal: string;
  durationSlow: string;
  ease: string;
  easeMechanical: string;
  easeSnappy: string;
}

export const DEFAULT_SEMANTIC_COLORS: Record<ThemePolarity, Record<ThemeSemanticKey, string>> = {
  light: {
    success: "#1e8e3e",
    warning: "#d97706",
    danger: "#b91c1c",
    info: "#027a9e",
  },
  dark: {
    success: "#1e8e3e",
    warning: "#d97706",
    danger: "#dc2626",
    info: "#027a9e",
  },
};

export const DEFAULT_THEME_PRESET = "graphite" as const;

export const DEFAULT_THEME_CONFIG: ThemePresetConfig = {
  base: "graphite",
  accent: "signal-orange",
  radius: "md",
  density: "default",
  font: "inter",
  defaultMode: "light",
};

export const THEME_BASES: Record<ThemeBaseId, BaseSurfaceSpec> = {
  graphite: {
    id: "graphite",
    label: "Graphite",
    dark: {
      canvas: "#0e0e10",
      surface1: "#161618",
      surface2: "#1e1e21",
      surface3: "#26262a",
      surface4: "#2b2b30",
      hairline: "#28282c",
      hairlineStrong: "#3a3a40",
      hairlineTertiary: "#4e4e56",
      ink: "#f2f1ed",
      inkMuted: "#cfcbc2",
      inkSubtle: "#96948e",
      inkTertiary: "#6e6c66",
      field: "rgb(255 255 255 / 0.03)",
    },
    light: {
      canvas: "#f4f3ef",
      surface1: "#ffffff",
      surface2: "#eae8e2",
      surface3: "#e1dfd8",
      surface4: "#ffffff",
      hairline: "#d8d5cd",
      hairlineStrong: "#bfbbb1",
      hairlineTertiary: "#a39f94",
      ink: "#121213",
      inkMuted: "#343330",
      inkSubtle: "#52514e",
      inkTertiary: "#6e6c67",
      field: "rgb(18 18 19 / 0.03)",
    },
  },
  linear: {
    id: "linear",
    label: "Linear",
    dark: {
      canvas: "#010102",
      surface1: "#0f1011",
      surface2: "#141516",
      surface3: "#18191a",
      surface4: "#191a1b",
      hairline: "#23252a",
      hairlineStrong: "#34343a",
      hairlineTertiary: "#3e3e44",
      ink: "#f7f8f8",
      inkMuted: "#d0d6e0",
      inkSubtle: "#8a8f98",
      inkTertiary: "#62666d",
      field: "rgb(255 255 255 / 0.025)",
    },
    light: {
      canvas: "#ffffff",
      surface1: "#ffffff",
      surface2: "#f5f6f6",
      surface3: "#eceef0",
      surface4: "#f6f7f7",
      hairline: "#e4e5e7",
      hairlineStrong: "#d2d4d8",
      hairlineTertiary: "#c2c5cb",
      ink: "#010102",
      inkMuted: "#26282e",
      inkSubtle: "#5c6068",
      inkTertiary: "#62666d",
      field: "rgb(1 1 2 / 0.025)",
    },
  },
  zinc: {
    id: "zinc",
    label: "Zinc",
    dark: {
      canvas: "#09090b",
      surface1: "#111114",
      surface2: "#18181b",
      surface3: "#202024",
      surface4: "#27272a",
      hairline: "#27272a",
      hairlineStrong: "#3f3f46",
      hairlineTertiary: "#52525b",
      ink: "#fafafa",
      inkMuted: "#d4d4d8",
      inkSubtle: "#a1a1aa",
      inkTertiary: "#71717a",
      field: "rgb(255 255 255 / 0.03)",
    },
    light: {
      canvas: "#ffffff",
      surface1: "#ffffff",
      surface2: "#f4f4f5",
      surface3: "#e4e4e7",
      surface4: "#f4f4f5",
      hairline: "#e4e4e7",
      hairlineStrong: "#d4d4d8",
      hairlineTertiary: "#a1a1aa",
      ink: "#09090b",
      inkMuted: "#27272a",
      inkSubtle: "#52525b",
      inkTertiary: "#71717a",
      field: "rgb(9 9 11 / 0.025)",
    },
  },
  slate: {
    id: "slate",
    label: "Slate",
    dark: {
      canvas: "#080d17",
      surface1: "#0f172a",
      surface2: "#152036",
      surface3: "#1e293b",
      surface4: "#253349",
      hairline: "#243247",
      hairlineStrong: "#334155",
      hairlineTertiary: "#475569",
      ink: "#f8fafc",
      inkMuted: "#cbd5e1",
      inkSubtle: "#94a3b8",
      inkTertiary: "#64748b",
      field: "rgb(255 255 255 / 0.03)",
    },
    light: {
      canvas: "#fafbfc",
      surface1: "#ffffff",
      surface2: "#f1f5f9",
      surface3: "#e2e8f0",
      surface4: "#f1f5f9",
      hairline: "#dce3ec",
      hairlineStrong: "#cbd5e1",
      hairlineTertiary: "#94a3b8",
      ink: "#0b1220",
      inkMuted: "#1e293b",
      inkSubtle: "#475569",
      inkTertiary: "#64748b",
      field: "rgb(15 23 42 / 0.025)",
    },
  },
  stone: {
    id: "stone",
    label: "Stone",
    dark: {
      canvas: "#0c0a09",
      surface1: "#161311",
      surface2: "#1c1917",
      surface3: "#26221f",
      surface4: "#2e2925",
      hairline: "#2e2925",
      hairlineStrong: "#44403c",
      hairlineTertiary: "#57534e",
      ink: "#fafaf9",
      inkMuted: "#d6d3d1",
      inkSubtle: "#a8a29e",
      inkTertiary: "#78716c",
      field: "rgb(255 255 255 / 0.03)",
    },
    light: {
      canvas: "#fafaf9",
      surface1: "#ffffff",
      surface2: "#f5f5f4",
      surface3: "#e7e5e4",
      surface4: "#f5f5f4",
      hairline: "#e7e5e4",
      hairlineStrong: "#d6d3d1",
      hairlineTertiary: "#a8a29e",
      ink: "#0c0a09",
      inkMuted: "#292524",
      inkSubtle: "#57534e",
      inkTertiary: "#78716c",
      field: "rgb(12 10 9 / 0.025)",
    },
  },
  nothing: {
    id: "nothing",
    label: "Nothing",
    dark: {
      canvas: "#000000",
      surface1: "#0d0d0d",
      surface2: "#161616",
      surface3: "#1f1f1f",
      surface4: "#282828",
      hairline: "#2e2e2e",
      hairlineStrong: "#4a4a4a",
      hairlineTertiary: "#666666",
      ink: "#ffffff",
      inkMuted: "#d4d4d4",
      inkSubtle: "#a3a3a3",
      inkTertiary: "#7a7a7a",
      field: "rgb(255 255 255 / 0.04)",
    },
    light: {
      canvas: "#ffffff",
      surface1: "#f7f7f7",
      surface2: "#efefef",
      surface3: "#e5e5e5",
      surface4: "#ffffff",
      hairline: "#cccccc",
      hairlineStrong: "#999999",
      hairlineTertiary: "#666666",
      ink: "#000000",
      inkMuted: "#262626",
      inkSubtle: "#525252",
      inkTertiary: "#737373",
      field: "rgb(0 0 0 / 0.035)",
    },
  },
};

export const THEME_ACCENTS: Record<ThemeAccentId, AccentSpec> = {
  "signal-orange": {
    id: "signal-orange",
    label: "Signal Orange",
    swatch: "#f2541b",
    dark: {
      primary: "#f2541b",
      primaryForeground: "#0e0e10",
      primaryHover: "#ff6b35",
      primaryFocus: "#f2541b",
      ring: "#f2541b",
    },
    light: {
      primary: "#c83e0b",
      primaryForeground: "#ffffff",
      primaryHover: "#b03508",
      primaryFocus: "#ea4b14",
      ring: "#ea4b14",
    },
  },
  "nothing-red": {
    id: "nothing-red",
    label: "Nothing Red",
    swatch: "#d71921",
    dark: {
      primary: "#ff3030",
      primaryForeground: "#000000",
      primaryHover: "#ff4d4d",
      primaryFocus: "#ff3030",
      ring: "#ff3030",
    },
    light: {
      primary: "#d71921",
      primaryForeground: "#ffffff",
      primaryHover: "#b8141b",
      primaryFocus: "#d71921",
      ring: "#d71921",
    },
  },
  lavender: {
    id: "lavender",
    label: "Lavender",
    swatch: "#5e6ad2",
    dark: {
      primary: "#5e6ad2",
      primaryForeground: "#ffffff",
      primaryHover: "#828fff",
      primaryFocus: "#5e69d1",
      ring: "#5e69d1",
    },
    light: {
      primary: "#5e6ad2",
      primaryForeground: "#ffffff",
      primaryHover: "#4f5bc4",
      primaryFocus: "#5e69d1",
      ring: "#5e69d1",
    },
  },
  cobalt: {
    id: "cobalt",
    label: "Cobalt",
    swatch: "#2563eb",
    dark: {
      primary: "#2563eb",
      primaryForeground: "#ffffff",
      primaryHover: "#3b82f6",
      primaryFocus: "#1d4ed8",
      ring: "#60a5fa",
    },
    light: {
      primary: "#1d4ed8",
      primaryForeground: "#ffffff",
      primaryHover: "#1e40af",
      primaryFocus: "#1d4ed8",
      ring: "#1d4ed8",
    },
  },
  emerald: {
    id: "emerald",
    label: "Emerald",
    swatch: "#15803d",
    dark: {
      primary: "#15803d",
      primaryForeground: "#ffffff",
      primaryHover: "#16a34a",
      primaryFocus: "#166534",
      ring: "#4ade80",
    },
    light: {
      primary: "#15803d",
      primaryForeground: "#ffffff",
      primaryHover: "#166534",
      primaryFocus: "#15803d",
      ring: "#15803d",
    },
  },
  amber: {
    id: "amber",
    label: "Amber",
    swatch: "#f59e0b",
    dark: {
      primary: "#f59e0b",
      primaryForeground: "#010102",
      primaryHover: "#fbbf24",
      primaryFocus: "#d97706",
      ring: "#fbbf24",
    },
    light: {
      primary: "#b45309",
      primaryForeground: "#ffffff",
      primaryHover: "#92400e",
      primaryFocus: "#b45309",
      ring: "#b45309",
    },
  },
  crimson: {
    id: "crimson",
    label: "Crimson",
    swatch: "#dc2626",
    dark: {
      primary: "#dc2626",
      primaryForeground: "#ffffff",
      primaryHover: "#ef4444",
      primaryFocus: "#b91c1c",
      ring: "#f87171",
    },
    light: {
      primary: "#b91c1c",
      primaryForeground: "#ffffff",
      primaryHover: "#991b1b",
      primaryFocus: "#b91c1c",
      ring: "#b91c1c",
    },
  },
  monochrome: {
    id: "monochrome",
    label: "Monochrome",
    swatch: "#f7f8f8",
    dark: {
      primary: "#f7f8f8",
      primaryForeground: "#010102",
      primaryHover: "#d0d6e0",
      primaryFocus: "#ffffff",
      ring: "#d0d6e0",
    },
    light: {
      primary: "#111113",
      primaryForeground: "#ffffff",
      primaryHover: "#27272a",
      primaryFocus: "#010102",
      ring: "#27272a",
    },
  },
};

export const THEME_RADII: Record<ThemeRadiusId, RadiusSpec> = {
  none: {
    id: "none",
    label: "Sharp (0px)",
    basePx: 0,
    scale: { xs: "0px", sm: "0px", md: "0px", lg: "0px", xl: "0px", xxl: "0px" },
  },
  sm: {
    id: "sm",
    label: "Crisp (4px)",
    basePx: 4,
    scale: { xs: "2px", sm: "3px", md: "4px", lg: "6px", xl: "8px", xxl: "12px" },
  },
  md: {
    id: "md",
    label: "Machined (6px)",
    basePx: 6,
    scale: { xs: "3px", sm: "4.5px", md: "6px", lg: "9px", xl: "12px", xxl: "18px" },
  },
  lg: {
    id: "lg",
    label: "Soft (12px)",
    basePx: 12,
    scale: { xs: "6px", sm: "8px", md: "12px", lg: "16px", xl: "20px", xxl: "28px" },
  },
  xl: {
    id: "xl",
    label: "Rounded (16px)",
    basePx: 16,
    scale: { xs: "8px", sm: "10px", md: "16px", lg: "20px", xl: "24px", xxl: "32px" },
  },
};

export const THEME_DENSITIES: Record<ThemeDensityId, DensitySpec> = {
  compact: {
    id: "compact",
    label: "Compact (90%)",
    percent: 90,
    spacing: "0.225rem",
  },
  default: {
    id: "default",
    label: "Default (100%)",
    percent: 100,
    spacing: "0.25rem",
  },
  comfortable: {
    id: "comfortable",
    label: "Spacious (110%)",
    percent: 110,
    spacing: "0.275rem",
  },
};

export const THEME_FONTS: Record<ThemeFontId, FontSpec> = {
  inter: {
    id: "inter",
    label: "Inter Variable",
    stack:
      '"Inter Variable", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  system: {
    id: "system",
    label: "System UI",
    stack:
      'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  geist: {
    id: "geist",
    label: "Geist Sans",
    stack: '"Geist", "Inter Variable", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
  jakarta: {
    id: "jakarta",
    label: "Plus Jakarta Sans",
    stack:
      '"Plus Jakarta Sans", "Inter Variable", ui-sans-serif, system-ui, -apple-system, sans-serif',
  },
};

export const THEME_DISPLAY_FONTS: Record<ThemeDisplayFontId, DisplayFontSpec> = {
  inherit: {
    id: "inherit",
    label: "Inherit (Sans)",
    stack: "var(--font-sans)",
  },
  doto: {
    id: "doto",
    label: "Doto (Dot Matrix)",
    stack: '"Doto", var(--font-mono)',
  },
};

export const THEME_BORDER_STYLES: Record<ThemeBorderStyleId, BorderStyleSpec> = {
  hairline: {
    id: "hairline",
    label: "Hairline",
    description: "Subtle 1px architectural hairlines with calibrated elevation shadows.",
  },
  crisp: {
    id: "crisp",
    label: "Crisp",
    description: "Higher-contrast 1px borders with tightened surface shadows.",
  },
  stark: {
    id: "stark",
    label: "Stark",
    description: "Hardware-grade stark 1px borders with flat zero-blur elevation.",
  },
};

export const THEME_SURFACE_PATTERNS: Record<ThemeSurfacePatternId, SurfacePatternSpec> = {
  none: {
    id: "none",
    label: "None",
    backgroundImage: "none",
  },
  dots: {
    id: "dots",
    label: "Dot Matrix",
    backgroundImage:
      "radial-gradient(color-mix(in oklab, var(--color-foreground) 14%, transparent) 1px, transparent 1px)",
    backgroundSize: "16px 16px",
  },
  hatch: {
    id: "hatch",
    label: "Diagonal Hatch",
    backgroundImage:
      "repeating-linear-gradient(-45deg, color-mix(in oklab, var(--color-foreground) 16%, transparent) 0px, color-mix(in oklab, var(--color-foreground) 16%, transparent) 1.5px, transparent 1.5px, transparent 5px)",
  },
  grid: {
    id: "grid",
    label: "Telemetry Grid",
    backgroundImage:
      "linear-gradient(to right, color-mix(in oklab, var(--color-foreground) 10%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--color-foreground) 10%, transparent) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
  },
};

export const THEME_MOTIONS: Record<ThemeMotionId, MotionSpec> = {
  tactile: {
    id: "tactile",
    label: "Tactile (Default)",
    durationEnter: "160ms",
    durationExit: "120ms",
    durationInstant: "80ms",
    durationFast: "150ms",
    durationNormal: "220ms",
    durationSlow: "350ms",
    ease: "cubic-bezier(0.22, 1, 0.36, 1)",
    easeMechanical: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    easeSnappy: "cubic-bezier(0.25, 1, 0.5, 1)",
  },
  crisp: {
    id: "crisp",
    label: "Crisp",
    durationEnter: "120ms",
    durationExit: "90ms",
    durationInstant: "50ms",
    durationFast: "100ms",
    durationNormal: "160ms",
    durationSlow: "240ms",
    ease: "cubic-bezier(0.2, 0, 0, 1)",
    easeMechanical: "cubic-bezier(0.2, 0.9, 0.2, 1)",
    easeSnappy: "cubic-bezier(0.2, 1, 0.3, 1)",
  },
  minimal: {
    id: "minimal",
    label: "Minimal",
    durationEnter: "90ms",
    durationExit: "60ms",
    durationInstant: "40ms",
    durationFast: "80ms",
    durationNormal: "120ms",
    durationSlow: "180ms",
    ease: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    easeMechanical: "cubic-bezier(0.25, 0.1, 0.25, 1)",
    easeSnappy: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  },
  none: {
    id: "none",
    label: "None (0ms)",
    durationEnter: "0ms",
    durationExit: "0ms",
    durationInstant: "0ms",
    durationFast: "0ms",
    durationNormal: "0ms",
    durationSlow: "0ms",
    ease: "linear",
    easeMechanical: "linear",
    easeSnappy: "linear",
  },
};

const hasOwn = <T extends object>(obj: T, key: unknown): key is Extract<keyof T, string> =>
  typeof key === "string" && Object.hasOwn(obj, key);

const DEFAULT_DISPLAY_FONT: ThemeDisplayFontId = "inherit";
const DEFAULT_BORDER_STYLE: ThemeBorderStyleId = "hairline";
const DEFAULT_SURFACE_PATTERN: ThemeSurfacePatternId = "none";
const DEFAULT_MOTION: ThemeMotionId = "tactile";

export const NAMED_THEME_PRESETS: NamedThemePreset[] = [
  {
    id: "graphite",
    label: "Graphite",
    description:
      "Dual-polarity anodized chalk light and matte graphite dark with machined 6px corners and Signal Orange.",
    config: { ...DEFAULT_THEME_CONFIG },
  },
  {
    id: "nothing",
    label: "Nothing",
    description:
      "OLED pure black and crisp paper surfaces with Nothing Signal Red, stark 1px borders, dot-matrix display accents, and crisp motion.",
    config: {
      base: "nothing",
      accent: "nothing-red",
      radius: "md",
      density: "default",
      font: "inter",
      defaultMode: "dark",
      displayFont: "doto",
      borderStyle: "stark",
      surfacePattern: "dots",
      motion: "crisp",
    },
  },
  {
    id: "linear",
    label: "Linear Craft",
    description:
      "Preserved Linear near-black canvas, four-step charcoal ladder, and lavender-blue accent.",
    config: {
      base: "linear",
      accent: "lavender",
      radius: "lg",
      density: "default",
      font: "inter",
      defaultMode: "dark",
    },
  },
  {
    id: "minimal-light",
    label: "Minimal Light",
    description: "High-contrast monochrome gallery canvas with crisp 4px corners.",
    config: {
      base: "zinc",
      accent: "monochrome",
      radius: "sm",
      density: "default",
      font: "inter",
      defaultMode: "light",
    },
  },
  {
    id: "console-dense",
    label: "Console Dense",
    description: "Compact 90% spacing for data-heavy dashboards and audit workflows.",
    config: {
      base: "slate",
      accent: "cobalt",
      radius: "sm",
      density: "compact",
      font: "inter",
      defaultMode: "dark",
    },
  },
  {
    id: "editorial-stone",
    label: "Editorial Stone",
    description: "Warm stone neutrals, emerald accent, and spacious 110% rhythm.",
    config: {
      base: "stone",
      accent: "emerald",
      radius: "lg",
      density: "comfortable",
      font: "jakarta",
      defaultMode: "dark",
    },
  },
];

const HEX6_RE = /^#([0-9a-fA-F]{6})$/;

export function isValidHexColor(value: string): boolean {
  return HEX6_RE.test(value.trim());
}

function hexToRgbTuple(hex: string): [number, number, number] {
  let clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
    clean = clean
      .split("")
      .map((ch) => `${ch}${ch}`)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbTupleToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));
  return "#" + [clamp(r), clamp(g), clamp(b)].map((n) => n.toString(16).padStart(2, "0")).join("");
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgbTuple(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatioHex(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Computes the WCAG 2.1 contrast ratio between two hex colors (3-digit or 6-digit).
 * Returns a value in the range [1, 21].
 */
export function contrastRatio(hexA: string, hexB: string): number {
  return contrastRatioHex(hexA, hexB);
}

function shiftHex(hex: string, targetHex: string, amount: number): string {
  const [r1, g1, b1] = hexToRgbTuple(hex);
  const [r2, g2, b2] = hexToRgbTuple(targetHex);
  return rgbTupleToHex(r1 + (r2 - r1) * amount, g1 + (g2 - g1) * amount, b1 + (b2 - b1) * amount);
}

export function resolveAccentTokens(
  accent: ThemeAccentId | string,
  mode: ThemePolarity,
): {
  primary: string;
  primaryForeground: string;
  primaryHover: string;
  primaryFocus: string;
  ring: string;
  contrast: number;
} {
  if (hasOwn(THEME_ACCENTS, accent)) {
    const spec = THEME_ACCENTS[accent][mode];
    return {
      ...spec,
      contrast: contrastRatioHex(spec.primaryForeground, spec.primary),
    };
  }

  const normalized =
    typeof accent === "string" && isValidHexColor(accent) ? accent.trim().toLowerCase() : "#c83e0b";
  const whiteRatio = contrastRatioHex("#ffffff", normalized);
  const darkRatio = contrastRatioHex("#0e0e10", normalized);
  const primaryForeground = whiteRatio >= darkRatio ? "#ffffff" : "#0e0e10";
  const contrast = Math.max(whiteRatio, darkRatio);

  return {
    primary: normalized,
    primaryForeground,
    primaryHover:
      mode === "dark"
        ? shiftHex(normalized, "#ffffff", 0.14)
        : shiftHex(normalized, "#010102", 0.14),
    primaryFocus: shiftHex(normalized, "#010102", 0.08),
    ring: normalized,
    contrast,
  };
}

function calibrateSemanticInk(hueHex: string, canvasHex: string, mode: ThemePolarity): string {
  const target = mode === "dark" ? "#ffffff" : "#0e0e10";
  let candidate = hueHex;
  for (let step = 0; step <= 10; step += 1) {
    const t = step * 0.08;
    candidate = shiftHex(hueHex, target, t);
    if (contrastRatioHex(candidate, canvasHex) >= 4.7) {
      return candidate;
    }
  }
  return target;
}

export function resolveSemanticTokens(
  overrides: ThemeSemanticOverrides | undefined,
  mode: ThemePolarity,
  canvasHex: string,
): {
  success: string;
  successForeground: string;
  warning: string;
  warningForeground: string;
  danger: string;
  dangerForeground: string;
  dangerOnSolid: string;
  info: string;
  infoForeground: string;
} {
  const defaults = DEFAULT_SEMANTIC_COLORS[mode];
  const pick = (key: ThemeSemanticKey) => {
    const raw = overrides?.[key];
    return raw && isValidHexColor(raw) ? raw.trim().toLowerCase() : defaults[key];
  };

  const success = pick("success");
  const warning = pick("warning");
  const danger = pick("danger");
  const info = pick("info");

  const whiteOnDanger = contrastRatioHex("#ffffff", danger);
  const darkOnDanger = contrastRatioHex("#0e0e10", danger);

  return {
    success,
    successForeground: calibrateSemanticInk(success, canvasHex, mode),
    warning,
    warningForeground: calibrateSemanticInk(warning, canvasHex, mode),
    danger,
    dangerForeground: calibrateSemanticInk(danger, canvasHex, mode),
    dangerOnSolid: whiteOnDanger >= darkOnDanger ? "#ffffff" : "#0e0e10",
    info,
    infoForeground: calibrateSemanticInk(info, canvasHex, mode),
  };
}

function hasCustomSemantics(semantic?: ThemeSemanticOverrides): boolean {
  if (!semantic) return false;
  return Boolean(
    (semantic.success && isValidHexColor(semantic.success)) ||
    (semantic.warning && isValidHexColor(semantic.warning)) ||
    (semantic.danger && isValidHexColor(semantic.danger)) ||
    (semantic.info && isValidHexColor(semantic.info)),
  );
}

function effectiveDisplayFont(config: ThemePresetConfig): ThemeDisplayFontId {
  return hasOwn(THEME_DISPLAY_FONTS, config.displayFont)
    ? config.displayFont
    : DEFAULT_DISPLAY_FONT;
}

function effectiveBorderStyle(config: ThemePresetConfig): ThemeBorderStyleId {
  return hasOwn(THEME_BORDER_STYLES, config.borderStyle)
    ? config.borderStyle
    : DEFAULT_BORDER_STYLE;
}

function effectiveSurfacePattern(config: ThemePresetConfig): ThemeSurfacePatternId {
  return hasOwn(THEME_SURFACE_PATTERNS, config.surfacePattern)
    ? config.surfacePattern
    : DEFAULT_SURFACE_PATTERN;
}

function effectiveMotion(config: ThemePresetConfig): ThemeMotionId {
  return hasOwn(THEME_MOTIONS, config.motion) ? config.motion : DEFAULT_MOTION;
}

export function buildScopedThemeVars(
  config: ThemePresetConfig,
  activeMode: ThemePolarity,
): Record<string, string> {
  const baseSpec = hasOwn(THEME_BASES, config.base)
    ? THEME_BASES[config.base]
    : THEME_BASES.graphite;
  const surface = baseSpec[activeMode];
  const accent = resolveAccentTokens(config.accent, activeMode);
  const semantic = resolveSemanticTokens(config.semantic, activeMode, surface.canvas);
  const radius = hasOwn(THEME_RADII, config.radius) ? THEME_RADII[config.radius] : THEME_RADII.md;
  const density = hasOwn(THEME_DENSITIES, config.density)
    ? THEME_DENSITIES[config.density]
    : THEME_DENSITIES.default;
  const font = hasOwn(THEME_FONTS, config.font) ? THEME_FONTS[config.font] : THEME_FONTS.inter;
  const displayFont = effectiveDisplayFont(config);
  const borderStyle = effectiveBorderStyle(config);
  const surfacePattern = effectiveSurfacePattern(config);
  const motion = effectiveMotion(config);

  const vars: Record<string, string> = {
    "--spacing": density.spacing,
    "--font-sans": font.stack,
    "--radius": `${radius.basePx}px`,
    "--radius-xs": radius.scale.xs,
    "--radius-sm": radius.scale.sm,
    "--radius-md": radius.scale.md,
    "--radius-lg": radius.scale.lg,
    "--radius-xl": radius.scale.xl,
    "--radius-xxl": radius.scale.xxl,

    "--color-background": surface.canvas,
    "--color-foreground": surface.ink,
    "--color-card": surface.surface1,
    "--color-card-foreground": surface.ink,
    "--color-popover": activeMode === "dark" ? surface.surface3 : surface.surface1,
    "--color-popover-foreground": surface.ink,
    "--color-secondary": surface.surface2,
    "--color-secondary-foreground": activeMode === "dark" ? surface.inkMuted : surface.ink,
    "--color-muted": surface.surface2,
    "--color-muted-foreground": surface.inkSubtle,
    "--color-accent": surface.surface3,
    "--color-accent-foreground": surface.ink,
    "--color-border": surface.hairline,
    "--color-input": surface.hairlineStrong,
    "--color-hairline": surface.hairline,
    "--color-hairline-strong": surface.hairlineStrong,
    "--color-hairline-tertiary": surface.hairlineTertiary,
    "--color-fog": surface.inkSubtle,
    "--color-field": surface.field,

    "--color-surface-base": surface.canvas,
    "--color-surface-raised": surface.surface1,
    "--color-surface-overlay": activeMode === "dark" ? surface.surface3 : surface.surface1,
    "--color-surface-inset": surface.surface2,

    "--color-sidebar": activeMode === "dark" ? surface.surface1 : surface.surface2,
    "--color-sidebar-foreground": surface.ink,
    "--color-sidebar-border": surface.hairline,
    "--color-sidebar-ring": accent.ring,
    "--color-sidebar-accent": surface.surface3,
    "--color-sidebar-accent-foreground": surface.ink,

    "--color-primary": accent.primary,
    "--color-primary-foreground": accent.primaryForeground,
    "--color-primary-hover": accent.primaryHover,
    "--color-primary-focus": accent.primaryFocus,
    "--color-ring": accent.ring,

    "--color-pulse-green": semantic.success,
    "--color-semantic-success": semantic.success,
    "--color-pulse-green-foreground": semantic.successForeground,
    "--color-amber-signal": semantic.warning,
    "--color-amber-signal-foreground": semantic.warningForeground,
    "--color-coral-red": semantic.danger,
    "--color-coral-red-foreground": semantic.dangerForeground,
    "--color-destructive": semantic.danger,
    "--color-destructive-foreground": semantic.dangerOnSolid,
    "--color-signal-teal": semantic.info,
    "--color-signal-teal-foreground": semantic.infoForeground,
  };

  if (displayFont === "doto") {
    vars["--font-display-dot"] = THEME_DISPLAY_FONTS.doto.stack;
    vars["--font-display"] = THEME_DISPLAY_FONTS.doto.stack;
  }

  if (borderStyle === "crisp") {
    vars["--color-border"] = surface.hairlineStrong;
    vars["--color-sidebar-border"] = surface.hairlineStrong;
    vars["--usalyt-border-style"] = "crisp";
    vars["--shadow-sm"] =
      activeMode === "dark"
        ? "rgba(0, 0, 0, 0.5) 0px 1px 1px 0px"
        : "rgba(0, 0, 0, 0.08) 0px 1px 1px 0px";
    vars["--shadow-md"] =
      activeMode === "dark"
        ? `0px 0px 0px 1px ${surface.hairlineStrong}, rgba(0, 0, 0, 0.45) 0px 2px 4px 0px`
        : `0px 0px 0px 1px ${surface.hairlineStrong}, rgba(0, 0, 0, 0.06) 0px 2px 4px 0px`;
  } else if (borderStyle === "stark") {
    vars["--color-border"] = surface.hairlineStrong;
    vars["--color-input"] = surface.hairlineTertiary;
    vars["--color-hairline"] = surface.hairlineStrong;
    vars["--color-hairline-strong"] = surface.hairlineTertiary;
    vars["--color-sidebar-border"] = surface.hairlineStrong;
    vars["--usalyt-border-style"] = "stark";
    vars["--shadow-sm"] = "none";
    vars["--shadow-md"] = `0px 0px 0px 1px ${surface.hairlineStrong}`;
    vars["--shadow-subtle"] = `0px 0px 0px 1px ${surface.hairline} inset`;
    vars["--shadow-xl"] = `0px 0px 0px 1px ${surface.hairlineTertiary}`;
  }

  if (surfacePattern !== DEFAULT_SURFACE_PATTERN) {
    const patternSpec = THEME_SURFACE_PATTERNS[surfacePattern];
    vars["--usalyt-surface-pattern"] = patternSpec.id;
    vars["--usalyt-surface-pattern-image"] = patternSpec.backgroundImage;
    if (patternSpec.backgroundSize) {
      vars["--usalyt-surface-pattern-size"] = patternSpec.backgroundSize;
    }
  }

  if (motion !== DEFAULT_MOTION) {
    const motionSpec = THEME_MOTIONS[motion];
    vars["--transition-duration-enter"] = motionSpec.durationEnter;
    vars["--transition-duration-exit"] = motionSpec.durationExit;
    vars["--duration-instant"] = motionSpec.durationInstant;
    vars["--duration-fast"] = motionSpec.durationFast;
    vars["--duration-normal"] = motionSpec.durationNormal;
    vars["--duration-slow"] = motionSpec.durationSlow;
    vars["--ease-out-expo"] = motionSpec.ease;
    vars["--ease-mechanical"] = motionSpec.easeMechanical;
    vars["--ease-snappy"] = motionSpec.easeSnappy;
  }

  return vars;
}

export function isDefaultThemeConfig(config: ThemePresetConfig): boolean {
  return (
    config.base === DEFAULT_THEME_CONFIG.base &&
    config.accent === DEFAULT_THEME_CONFIG.accent &&
    config.radius === DEFAULT_THEME_CONFIG.radius &&
    config.density === DEFAULT_THEME_CONFIG.density &&
    config.font === DEFAULT_THEME_CONFIG.font &&
    config.defaultMode === DEFAULT_THEME_CONFIG.defaultMode &&
    effectiveDisplayFont(config) === DEFAULT_DISPLAY_FONT &&
    effectiveBorderStyle(config) === DEFAULT_BORDER_STYLE &&
    effectiveSurfacePattern(config) === DEFAULT_SURFACE_PATTERN &&
    effectiveMotion(config) === DEFAULT_MOTION &&
    !hasCustomSemantics(config.semantic)
  );
}

export function encodeThemePreset(config: ThemePresetConfig): string {
  const customSem = hasCustomSemantics(config.semantic);
  if (!customSem) {
    const matched = NAMED_THEME_PRESETS.find(
      (preset) =>
        preset.config.base === config.base &&
        preset.config.accent === config.accent &&
        preset.config.radius === config.radius &&
        preset.config.density === config.density &&
        preset.config.font === config.font &&
        preset.config.defaultMode === config.defaultMode &&
        effectiveDisplayFont(preset.config) === effectiveDisplayFont(config) &&
        effectiveBorderStyle(preset.config) === effectiveBorderStyle(config) &&
        effectiveSurfacePattern(preset.config) === effectiveSurfacePattern(config) &&
        effectiveMotion(preset.config) === effectiveMotion(config),
    );
    if (matched) return matched.id;
  }

  const params = new URLSearchParams();
  if (config.base !== DEFAULT_THEME_CONFIG.base) params.set("base", config.base);
  if (config.accent !== DEFAULT_THEME_CONFIG.accent) params.set("accent", config.accent);
  if (config.radius !== DEFAULT_THEME_CONFIG.radius) params.set("radius", config.radius);
  if (config.density !== DEFAULT_THEME_CONFIG.density) params.set("density", config.density);
  if (config.font !== DEFAULT_THEME_CONFIG.font) params.set("font", config.font);
  if (config.defaultMode !== DEFAULT_THEME_CONFIG.defaultMode) {
    params.set("mode", config.defaultMode);
  }
  const displayFont = effectiveDisplayFont(config);
  if (displayFont !== DEFAULT_DISPLAY_FONT) params.set("displayFont", displayFont);
  const borderStyle = effectiveBorderStyle(config);
  if (borderStyle !== DEFAULT_BORDER_STYLE) params.set("borderStyle", borderStyle);
  const surfacePattern = effectiveSurfacePattern(config);
  if (surfacePattern !== DEFAULT_SURFACE_PATTERN) params.set("surfacePattern", surfacePattern);
  const motion = effectiveMotion(config);
  if (motion !== DEFAULT_MOTION) params.set("motion", motion);

  if (config.semantic) {
    for (const key of ["success", "warning", "danger", "info"] as const) {
      const value = config.semantic[key];
      if (value && isValidHexColor(value)) {
        params.set(key, value.toLowerCase());
      }
    }
  }
  return params.toString() || DEFAULT_THEME_PRESET;
}

export function decodeThemePreset(input: string): ThemePresetConfig {
  const trimmed = input.trim();
  if (!trimmed) return { ...DEFAULT_THEME_CONFIG };

  const lower = trimmed.toLowerCase();
  if (lower === "rams") return { ...DEFAULT_THEME_CONFIG };
  if (lower === "rams-dark") {
    return { ...DEFAULT_THEME_CONFIG, defaultMode: "dark" };
  }

  const named = NAMED_THEME_PRESETS.find((preset) => preset.id.toLowerCase() === lower);
  if (named) return { ...named.config };

  let queryString = trimmed;
  if (trimmed.includes("?")) {
    queryString = trimmed.slice(trimmed.indexOf("?") + 1);
  }
  const params = new URLSearchParams(queryString);
  const presetParam = params.get("preset")?.toLowerCase();
  const baseFromPreset =
    presetParam === "rams"
      ? DEFAULT_THEME_CONFIG
      : presetParam === "rams-dark"
        ? { ...DEFAULT_THEME_CONFIG, defaultMode: "dark" as const }
        : presetParam
          ? NAMED_THEME_PRESETS.find((p) => p.id.toLowerCase() === presetParam)?.config
          : undefined;
  const resolved: ThemePresetConfig = {
    ...(baseFromPreset ?? DEFAULT_THEME_CONFIG),
  };

  const base = params.get("base")?.toLowerCase();
  if (base === "rams") {
    resolved.base = "graphite";
  } else if (hasOwn(THEME_BASES, base)) {
    resolved.base = base;
  }

  const accent = params.get("accent");
  if (accent) {
    if (hasOwn(THEME_ACCENTS, accent)) {
      resolved.accent = accent;
    } else if (isValidHexColor(accent)) {
      resolved.accent = accent.toLowerCase();
    } else if (isValidHexColor(`#${accent}`)) {
      resolved.accent = `#${accent.toLowerCase()}`;
    }
  }

  const radius = params.get("radius");
  if (hasOwn(THEME_RADII, radius)) {
    resolved.radius = radius;
  }

  const density = params.get("density");
  if (hasOwn(THEME_DENSITIES, density)) {
    resolved.density = density;
  }

  const font = params.get("font");
  if (hasOwn(THEME_FONTS, font)) {
    resolved.font = font;
  }

  const mode = params.get("mode");
  if (mode === "dark" || mode === "light") {
    resolved.defaultMode = mode;
  }

  const displayFont = (params.get("displayFont") ?? params.get("display-font"))?.toLowerCase();
  if (hasOwn(THEME_DISPLAY_FONTS, displayFont)) {
    if (displayFont === DEFAULT_DISPLAY_FONT) {
      delete resolved.displayFont;
    } else {
      resolved.displayFont = displayFont;
    }
  }

  const borderStyle = (params.get("borderStyle") ?? params.get("border-style"))?.toLowerCase();
  if (hasOwn(THEME_BORDER_STYLES, borderStyle)) {
    if (borderStyle === DEFAULT_BORDER_STYLE) {
      delete resolved.borderStyle;
    } else {
      resolved.borderStyle = borderStyle;
    }
  }

  const surfacePattern = (
    params.get("surfacePattern") ?? params.get("surface-pattern")
  )?.toLowerCase();
  if (hasOwn(THEME_SURFACE_PATTERNS, surfacePattern)) {
    if (surfacePattern === DEFAULT_SURFACE_PATTERN) {
      delete resolved.surfacePattern;
    } else {
      resolved.surfacePattern = surfacePattern;
    }
  }

  const motion = params.get("motion")?.toLowerCase();
  if (hasOwn(THEME_MOTIONS, motion)) {
    if (motion === DEFAULT_MOTION) {
      delete resolved.motion;
    } else {
      resolved.motion = motion;
    }
  }

  const semantic: ThemeSemanticOverrides = {};
  for (const key of ["success", "warning", "danger", "info"] as const) {
    const val = params.get(key);
    if (!val) continue;
    if (isValidHexColor(val)) {
      semantic[key] = val.toLowerCase();
    } else if (isValidHexColor(`#${val}`)) {
      semantic[key] = `#${val.toLowerCase()}`;
    }
  }
  if (Object.keys(semantic).length > 0) {
    resolved.semantic = semantic;
  }

  return resolved;
}

/**
 * Resolves a preset identifier, URL/query string, or partial configuration
 * object into a normalized `ThemePresetConfig`.
 */
export function resolveThemePreset(input?: string | Partial<ThemePresetConfig>): ThemePresetConfig {
  if (!input) {
    return { ...DEFAULT_THEME_CONFIG };
  }
  if (typeof input === "string") {
    return decodeThemePreset(input);
  }

  const resolved: ThemePresetConfig = {
    ...DEFAULT_THEME_CONFIG,
    ...input,
  };

  if (!hasOwn(THEME_BASES, resolved.base)) {
    resolved.base = DEFAULT_THEME_CONFIG.base;
  }
  if (!hasOwn(THEME_ACCENTS, resolved.accent)) {
    resolved.accent =
      typeof resolved.accent === "string" && isValidHexColor(resolved.accent)
        ? resolved.accent.trim().toLowerCase()
        : DEFAULT_THEME_CONFIG.accent;
  }
  if (!hasOwn(THEME_RADII, resolved.radius)) {
    resolved.radius = DEFAULT_THEME_CONFIG.radius;
  }
  if (!hasOwn(THEME_DENSITIES, resolved.density)) {
    resolved.density = DEFAULT_THEME_CONFIG.density;
  }
  if (!hasOwn(THEME_FONTS, resolved.font)) {
    resolved.font = DEFAULT_THEME_CONFIG.font;
  }
  if (resolved.defaultMode !== "light" && resolved.defaultMode !== "dark") {
    resolved.defaultMode = DEFAULT_THEME_CONFIG.defaultMode;
  }

  if (
    !hasOwn(THEME_DISPLAY_FONTS, resolved.displayFont) ||
    resolved.displayFont === DEFAULT_DISPLAY_FONT
  ) {
    delete resolved.displayFont;
  }
  if (
    !hasOwn(THEME_BORDER_STYLES, resolved.borderStyle) ||
    resolved.borderStyle === DEFAULT_BORDER_STYLE
  ) {
    delete resolved.borderStyle;
  }
  if (
    !hasOwn(THEME_SURFACE_PATTERNS, resolved.surfacePattern) ||
    resolved.surfacePattern === DEFAULT_SURFACE_PATTERN
  ) {
    delete resolved.surfacePattern;
  }
  if (!hasOwn(THEME_MOTIONS, resolved.motion) || resolved.motion === DEFAULT_MOTION) {
    delete resolved.motion;
  }

  if (resolved.semantic) {
    const cleanSemantic: ThemeSemanticOverrides = {};
    for (const key of ["success", "warning", "danger", "info"] as const) {
      const value = resolved.semantic[key];
      if (value && isValidHexColor(value)) {
        cleanSemantic[key] = value.trim().toLowerCase();
      }
    }
    if (Object.keys(cleanSemantic).length > 0) {
      resolved.semantic = cleanSemantic;
    } else {
      delete resolved.semantic;
    }
  }

  return resolved;
}

const PRESET_MARKER_START = "/* usalyt:theme-preset:start */";
const PRESET_MARKER_END = "/* usalyt:theme-preset:end */";

function formatCssDecls(vars: Record<string, string>, indent = "    "): string {
  return Object.entries(vars)
    .map(([key, value]) => `${indent}${key}: ${value};`)
    .join("\n");
}

/**
 * Render a standalone CSS override block for the selected theme preset.
 * Safe to paste into a consumer stylesheet or append to `usalyt-theme.css`.
 */
export function renderThemeOverrideCss(config: ThemePresetConfig): string {
  const darkVars = buildScopedThemeVars(config, "dark");
  const lightVars = buildScopedThemeVars(config, "light");
  const defaultIsLight = config.defaultMode === "light";

  const rootSelector = defaultIsLight
    ? ':root,\n  html[data-theme="light"]:not(.dark)'
    : ':root,\n  .dark,\n  html[data-theme="dark"]';
  const altSelector = defaultIsLight
    ? '.dark,\n  html[data-theme="dark"]'
    : 'html[data-theme="light"]:not(.dark)';

  const rootVars = defaultIsLight ? lightVars : darkVars;
  const altVars = defaultIsLight ? darkVars : lightVars;
  const presetCode = encodeThemePreset(config);

  return [
    PRESET_MARKER_START,
    `/* Usalyt Theme Preset: ${presetCode} */`,
    "@layer base {",
    `  ${rootSelector} {`,
    formatCssDecls(rootVars),
    "  }",
    "",
    `  ${altSelector} {`,
    formatCssDecls(altVars),
    "  }",
    "}",
    PRESET_MARKER_END,
  ].join("\n");
}

/**
 * Combine the base `theme.css` from the registry with a calibrated preset block.
 * Idempotent: re-applying replaces any prior `usalyt:theme-preset` block.
 */
export function applyThemePresetToCss(baseThemeCss: string, config: ThemePresetConfig): string {
  const stripped = baseThemeCss
    .replace(
      /\n*\/\* usalyt:theme-preset:start \*\/[\s\S]*?\/\* usalyt:theme-preset:end \*\/\n*/g,
      "\n",
    )
    .trimEnd();

  if (isDefaultThemeConfig(config)) {
    return `${stripped}\n`;
  }

  return `${stripped}\n\n${renderThemeOverrideCss(config)}\n`;
}
