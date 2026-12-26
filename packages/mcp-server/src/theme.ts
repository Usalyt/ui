import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type {
  ThemeAccentId,
  ThemeBaseId,
  ThemeBorderStyleId,
  ThemeDensityId,
  ThemeDisplayFontId,
  ThemeFontId,
  ThemeMotionId,
  ThemePolarity,
  ThemePresetConfig,
  ThemeRadiusId,
  ThemeSemanticKey,
  ThemeSemanticOverrides,
  ThemeSurfacePatternId,
} from "@usalyt/registry/theme-presets";

type ThemePresetsModule = typeof import("@usalyt/registry/theme-presets");

export class ThemeInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ThemeInputError";
  }
}

let cachedThemeModulePromise: Promise<ThemePresetsModule> | null = null;

/**
 * Dynamically loads `@usalyt/registry/theme-presets` on first theme tool call.
 * Keeping this lazy ensures startup always validates `@usalyt/registry/registry.json`
 * first and emits actionable registry diagnostics on incomplete installations.
 */
export async function loadThemePresets(): Promise<ThemePresetsModule> {
  if (!cachedThemeModulePromise) {
    cachedThemeModulePromise = (async () => {
      try {
        return await import("@usalyt/registry/theme-presets");
      } catch (packageError) {
        const here = dirname(fileURLToPath(import.meta.url));
        const devFallback = resolve(here, "../../registry/dist/theme-presets.js");
        if (process.env.NODE_ENV !== "production" && existsSync(devFallback)) {
          return (await import(pathToFileURL(devFallback).href)) as ThemePresetsModule;
        }
        const reason = packageError instanceof Error ? packageError.message : String(packageError);
        throw new Error(
          `Cannot load "@usalyt/registry/theme-presets". Reinstall @usalyt/registry to restore theme presets. Resolution error: ${reason}`,
        );
      }
    })();
  }
  try {
    return await cachedThemeModulePromise;
  } catch (error) {
    cachedThemeModulePromise = null;
    throw error;
  }
}

const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const SEMANTIC_KEYS: readonly ThemeSemanticKey[] = ["success", "warning", "danger", "info"];
export const DESIGN_TOKEN_CATEGORIES = [
  "all",
  "color",
  "type",
  "spacing",
  "radius",
  "motion",
  "surface",
] as const;
export type DesignTokenCategory = (typeof DESIGN_TOKEN_CATEGORIES)[number];

export interface ContrastAuditResult {
  foreground: string;
  background: string;
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  uiComponent: boolean;
}

function normalizeHexInput(raw: unknown, fieldName: string): string {
  if (typeof raw !== "string") {
    throw new ThemeInputError(
      `Invalid "${fieldName}" argument: expected a hex color string such as "#121213" or "#fff".`,
    );
  }
  const trimmed = raw.trim();
  if (!HEX_COLOR_RE.test(trimmed)) {
    throw new ThemeInputError(
      `Invalid "${fieldName}" hex color "${raw}": expected a 3-digit or 6-digit hex color with leading "#" (e.g. "#ffffff" or "#0e0e10").`,
    );
  }
  return trimmed.toLowerCase();
}

function buildContrastResult(
  foreground: string,
  background: string,
  rawRatio: number,
): ContrastAuditResult {
  const ratio = Math.round(rawRatio * 100) / 100;
  return {
    foreground,
    background,
    ratio,
    aaNormal: rawRatio >= 4.5,
    aaLarge: rawRatio >= 3,
    aaaNormal: rawRatio >= 7,
    aaaLarge: rawRatio >= 4.5,
    uiComponent: rawRatio >= 3,
  };
}

export async function auditContrast(
  foreground: unknown,
  background: unknown,
): Promise<ContrastAuditResult> {
  const fg = normalizeHexInput(foreground, "foreground");
  const bg = normalizeHexInput(background, "background");
  const theme = await loadThemePresets();
  const rawRatio = theme.contrastRatio(fg, bg);
  return buildContrastResult(fg, bg, rawRatio);
}

export async function listThemePresetsPayload() {
  const theme = await loadThemePresets();
  return {
    defaultPreset: theme.DEFAULT_THEME_PRESET,
    presets: theme.NAMED_THEME_PRESETS,
    axes: {
      base: Object.values(theme.THEME_BASES),
      accent: Object.values(theme.THEME_ACCENTS),
      radius: Object.values(theme.THEME_RADII),
      density: Object.values(theme.THEME_DENSITIES),
      font: Object.values(theme.THEME_FONTS),
      displayFont: Object.values(theme.THEME_DISPLAY_FONTS),
      borderStyle: Object.values(theme.THEME_BORDER_STYLES),
      surfacePattern: Object.values(theme.THEME_SURFACE_PATTERNS),
      motion: Object.values(theme.THEME_MOTIONS),
      defaultMode: ["light", "dark"] as ThemePolarity[],
    },
  };
}

function assertOptionalEnum<T extends string>(
  raw: unknown,
  fieldName: string,
  validMap: Record<T, unknown>,
): T | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw !== "string" || !Object.hasOwn(validMap, raw)) {
    throw new ThemeInputError(
      `Invalid "${fieldName}" value "${String(raw)}". Allowed values: ${Object.keys(validMap).join(", ")}.`,
    );
  }
  return raw as T;
}

export async function generateThemeCssPayload(rawArgs: Record<string, unknown>) {
  const theme = await loadThemePresets();

  let baseConfig: ThemePresetConfig = { ...theme.DEFAULT_THEME_CONFIG };

  if (rawArgs.preset !== undefined) {
    if (typeof rawArgs.preset !== "string" || rawArgs.preset.trim() === "") {
      throw new ThemeInputError(
        `Invalid "preset" argument: expected a named preset ID or Theme Studio query/URL string.`,
      );
    }
    const presetInput = rawArgs.preset.trim();
    if (presetInput.length > 2048 || /[\r\n\0]/.test(presetInput)) {
      throw new ThemeInputError(
        `Invalid "preset" argument: input contains unsupported characters or exceeds length limit.`,
      );
    }
    const lowered = presetInput.toLowerCase();
    const isKnownNamed =
      lowered === "rams" ||
      lowered === "rams-dark" ||
      theme.NAMED_THEME_PRESETS.some((preset) => preset.id.toLowerCase() === lowered);
    const isQueryOrUrl = presetInput.includes("=") || presetInput.includes("?");
    if (!isKnownNamed && !isQueryOrUrl) {
      const available = theme.NAMED_THEME_PRESETS.map((preset) => preset.id).join(", ");
      throw new ThemeInputError(
        `Unknown theme preset "${presetInput}". Available presets: ${available} (or pass a Theme Studio query/URL).`,
      );
    }
    baseConfig = theme.resolveThemePreset(presetInput);
  }

  const base = assertOptionalEnum<ThemeBaseId>(rawArgs.base, "base", theme.THEME_BASES);
  const radius = assertOptionalEnum<ThemeRadiusId>(rawArgs.radius, "radius", theme.THEME_RADII);
  const density = assertOptionalEnum<ThemeDensityId>(
    rawArgs.density,
    "density",
    theme.THEME_DENSITIES,
  );
  const font = assertOptionalEnum<ThemeFontId>(rawArgs.font, "font", theme.THEME_FONTS);
  const displayFont = assertOptionalEnum<ThemeDisplayFontId>(
    rawArgs.displayFont,
    "displayFont",
    theme.THEME_DISPLAY_FONTS,
  );
  const borderStyle = assertOptionalEnum<ThemeBorderStyleId>(
    rawArgs.borderStyle,
    "borderStyle",
    theme.THEME_BORDER_STYLES,
  );
  const surfacePattern = assertOptionalEnum<ThemeSurfacePatternId>(
    rawArgs.surfacePattern,
    "surfacePattern",
    theme.THEME_SURFACE_PATTERNS,
  );
  const motion = assertOptionalEnum<ThemeMotionId>(rawArgs.motion, "motion", theme.THEME_MOTIONS);

  let accent: ThemeAccentId | string | undefined;
  if (rawArgs.accent !== undefined) {
    if (typeof rawArgs.accent !== "string" || rawArgs.accent.trim() === "") {
      throw new ThemeInputError(
        `Invalid "accent" argument: expected a built-in accent ID or 6-digit hex color.`,
      );
    }
    const rawAccent = rawArgs.accent.trim();
    if (Object.hasOwn(theme.THEME_ACCENTS, rawAccent)) {
      accent = rawAccent as ThemeAccentId;
    } else if (theme.isValidHexColor(rawAccent)) {
      accent = rawAccent.toLowerCase();
    } else {
      throw new ThemeInputError(
        `Invalid "accent" value "${rawAccent}". Use one of (${Object.keys(theme.THEME_ACCENTS).join(", ")}) or a 6-digit hex color such as "#2563eb".`,
      );
    }
  }

  let defaultMode: ThemePolarity | undefined;
  if (rawArgs.defaultMode !== undefined) {
    if (rawArgs.defaultMode !== "light" && rawArgs.defaultMode !== "dark") {
      throw new ThemeInputError(
        `Invalid "defaultMode" value "${String(rawArgs.defaultMode)}". Expected "light" or "dark".`,
      );
    }
    defaultMode = rawArgs.defaultMode;
  }

  let semantic: ThemeSemanticOverrides | undefined;
  if (rawArgs.semantic !== undefined) {
    if (
      typeof rawArgs.semantic !== "object" ||
      rawArgs.semantic === null ||
      Array.isArray(rawArgs.semantic)
    ) {
      throw new ThemeInputError(
        `Invalid "semantic" argument: expected an object with optional keys ${SEMANTIC_KEYS.join(", ")}.`,
      );
    }
    const validatedSemantic: ThemeSemanticOverrides = {};
    for (const [key, value] of Object.entries(rawArgs.semantic as Record<string, unknown>)) {
      if (!SEMANTIC_KEYS.includes(key as ThemeSemanticKey)) {
        throw new ThemeInputError(
          `Invalid "semantic.${key}" key. Allowed keys: ${SEMANTIC_KEYS.join(", ")}.`,
        );
      }
      if (value === undefined) continue;
      if (typeof value !== "string" || !theme.isValidHexColor(value)) {
        throw new ThemeInputError(
          `Invalid "semantic.${key}" color "${String(value)}": expected a 6-digit hex color such as "#16a34a".`,
        );
      }
      validatedSemantic[key as ThemeSemanticKey] = value.trim().toLowerCase();
    }
    if (Object.keys(validatedSemantic).length > 0) {
      semantic = { ...(baseConfig.semantic ?? {}), ...validatedSemantic };
    }
  }

  const merged: Partial<ThemePresetConfig> = {
    ...baseConfig,
    ...(base !== undefined ? { base } : {}),
    ...(accent !== undefined ? { accent } : {}),
    ...(radius !== undefined ? { radius } : {}),
    ...(density !== undefined ? { density } : {}),
    ...(font !== undefined ? { font } : {}),
    ...(displayFont !== undefined ? { displayFont } : {}),
    ...(borderStyle !== undefined ? { borderStyle } : {}),
    ...(surfacePattern !== undefined ? { surfacePattern } : {}),
    ...(motion !== undefined ? { motion } : {}),
    ...(defaultMode !== undefined ? { defaultMode } : {}),
    ...(semantic !== undefined ? { semantic } : {}),
  };

  const config = theme.resolveThemePreset(merged);
  const css = theme.renderThemeOverrideCss(config);

  const measureMode = (mode: ThemePolarity) => {
    const vars = theme.buildScopedThemeVars(config, mode);
    const canvas = vars["--color-background"]!;
    const ink = vars["--color-foreground"]!;
    const mutedInk = vars["--color-muted-foreground"]!;
    const primary = vars["--color-primary"]!;
    const primaryFg = vars["--color-primary-foreground"]!;
    const destructive = vars["--color-destructive"]!;
    const destructiveFg = vars["--color-destructive-foreground"]!;

    return {
      inkOnCanvas: buildContrastResult(ink, canvas, theme.contrastRatio(ink, canvas)),
      mutedOnCanvas: buildContrastResult(mutedInk, canvas, theme.contrastRatio(mutedInk, canvas)),
      primaryForegroundOnPrimary: buildContrastResult(
        primaryFg,
        primary,
        theme.contrastRatio(primaryFg, primary),
      ),
      destructiveForegroundOnDestructive: buildContrastResult(
        destructiveFg,
        destructive,
        theme.contrastRatio(destructiveFg, destructive),
      ),
    };
  };

  const lightContrast = measureMode("light");
  const darkContrast = measureMode("dark");
  const contrast = {
    light: lightContrast,
    dark: darkContrast,
    passesAA:
      lightContrast.inkOnCanvas.aaNormal &&
      darkContrast.inkOnCanvas.aaNormal &&
      lightContrast.primaryForegroundOnPrimary.aaNormal &&
      darkContrast.primaryForegroundOnPrimary.aaNormal,
  };

  const encoded = theme.encodeThemePreset(config);
  const cliCommand = encoded.includes("=")
    ? `npx usalyt theme apply --preset "${encoded}"`
    : `npx usalyt theme apply --preset ${encoded}`;

  return {
    config,
    css,
    contrast,
    cliCommand,
  };
}

export interface ParsedDesignToken {
  name: string;
  categories: Exclude<DesignTokenCategory, "all">[];
  value?: string;
  light?: string;
  dark?: string;
}

const SURFACE_COLOR_TOKEN_RE =
  /^--color-(canvas|surface-|inverse-canvas|inverse-surface-|hairline|border|input|field|background|card|popover|sidebar)/;

function categorizeCssToken(name: string): Exclude<DesignTokenCategory, "all">[] {
  if (
    name.startsWith("--font-") ||
    name.startsWith("--text-") ||
    name.startsWith("--leading-") ||
    name.startsWith("--tracking-")
  ) {
    return ["type"];
  }
  if (name.startsWith("--spacing")) {
    return ["spacing"];
  }
  if (name.startsWith("--radius")) {
    return ["radius"];
  }
  if (
    name.startsWith("--ease-") ||
    name.startsWith("--transition-") ||
    name.startsWith("--duration-") ||
    name.startsWith("--animate-")
  ) {
    return ["motion"];
  }
  if (
    name.startsWith("--shadow-") ||
    name.startsWith("--usalyt-surface-") ||
    name.startsWith("--usalyt-border-")
  ) {
    return ["surface"];
  }
  if (name.startsWith("--color-")) {
    if (SURFACE_COLOR_TOKEN_RE.test(name)) {
      return ["color", "surface"];
    }
    return ["color"];
  }
  return ["surface"];
}

type TokenScope = "theme" | "light" | "dark" | "ignore";

function classifyBlockHeader(header: string, parentScope: TokenScope): TokenScope {
  if (parentScope === "ignore") return "ignore";
  const normalized = header.replace(/\s+/g, " ").trim().toLowerCase();
  if (
    normalized.includes("prefers-reduced-motion") ||
    normalized.startsWith("@keyframes") ||
    normalized.startsWith("@font-face")
  ) {
    return "ignore";
  }
  if (normalized.startsWith("@theme")) {
    return "theme";
  }
  if (normalized.includes(".dark") && !normalized.includes(":not(.dark)")) {
    return "dark";
  }
  if (normalized.includes('data-theme="dark"') || normalized.includes("data-theme='dark'")) {
    return "dark";
  }
  if (
    normalized.includes(":root") ||
    normalized.includes('data-theme="light"') ||
    normalized.includes("data-theme='light'")
  ) {
    return "light";
  }
  return parentScope;
}

export function parseDesignTokens(
  themeCss: string,
  category: DesignTokenCategory = "all",
): {
  category: DesignTokenCategory;
  source: string;
  count: number;
  tokens: ParsedDesignToken[];
} {
  const withoutComments = themeCss.replace(/\/\*[\s\S]*?\*\//g, "");
  const tokenMap = new Map<string, ParsedDesignToken>();

  const scopeStack: TokenScope[] = ["theme"];
  let buffer = "";

  const flushDeclaration = (rawDecl: string, scope: TokenScope) => {
    if (scope === "ignore") return;
    const match = /^\s*(--[a-zA-Z0-9-]+)\s*:\s*([\s\S]+?)\s*$/.exec(rawDecl);
    if (!match) return;
    const name = match[1]!;
    const value = match[2]!.replace(/\s+/g, " ").trim();
    if (!value) return;

    let entry = tokenMap.get(name);
    if (!entry) {
      entry = {
        name,
        categories: categorizeCssToken(name),
      };
      tokenMap.set(name, entry);
    }
    if (scope === "theme") {
      entry.value = value;
    } else if (scope === "light") {
      entry.light = value;
      if (entry.value === undefined) entry.value = value;
    } else if (scope === "dark") {
      entry.dark = value;
      if (entry.value === undefined) entry.value = value;
    }
  };

  for (let i = 0; i < withoutComments.length; i += 1) {
    const ch = withoutComments[i]!;
    const currentScope = scopeStack[scopeStack.length - 1] ?? "theme";

    if (ch === "{") {
      const nextScope = classifyBlockHeader(buffer, currentScope);
      scopeStack.push(nextScope);
      buffer = "";
      continue;
    }

    if (ch === "}") {
      if (buffer.trim()) {
        flushDeclaration(buffer, currentScope);
      }
      if (scopeStack.length > 1) {
        scopeStack.pop();
      }
      buffer = "";
      continue;
    }

    if (ch === ";") {
      flushDeclaration(buffer, currentScope);
      buffer = "";
      continue;
    }

    buffer += ch;
  }

  const allTokens = [...tokenMap.values()];
  const filtered =
    category === "all"
      ? allTokens
      : allTokens.filter((token) => token.categories.includes(category));

  return {
    category,
    source: "styles/theme.css",
    count: filtered.length,
    tokens: filtered,
  };
}
