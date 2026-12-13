import {
  buildScopedThemeVars,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isDefaultThemeConfig,
  NAMED_THEME_PRESETS,
  type ThemePolarity,
  type ThemePresetConfig,
} from "../../../../packages/registry/src/theme-presets";

export const DOCS_PRESET_STORAGE_KEY = "usalyt-docs-theme-preset";
export const DOCS_PRESET_TTL_MS = 60 * 60 * 1000; // 1 hour
export const DOCS_PRESET_EVENT = "usalyt-preset-change";

export interface StoredDocsThemePreset {
  preset: string;
  savedAt: number;
  lightVars: Record<string, string>;
  darkVars: Record<string, string>;
}

const APPLIED_KEYS_ATTR = "data-usalyt-applied-vars";

function getActivePolarity(): ThemePolarity {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ||
    document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

export function clearRootThemePresetVars(): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const applied = root.getAttribute(APPLIED_KEYS_ATTR);
  if (applied) {
    for (const key of applied.split(",")) {
      if (key) root.style.removeProperty(key);
    }
    root.removeAttribute(APPLIED_KEYS_ATTR);
  }
}

export function applyThemeVarsToRoot(vars: Record<string, string> | null): void {
  if (typeof document === "undefined") return;
  clearRootThemePresetVars();
  if (!vars) return;
  const root = document.documentElement;
  const keys = Object.keys(vars);
  for (const key of keys) {
    root.style.setProperty(key, vars[key]);
  }
  root.setAttribute(APPLIED_KEYS_ATTR, keys.join(","));
}

/**
 * Reads the persisted docs preset from `localStorage`.
 * Automatically clears and resets to default once older than 1 hour.
 */
export function readStoredDocsThemePreset(now = Date.now()): StoredDocsThemePreset | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(DOCS_PRESET_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredDocsThemePreset>;
    if (
      !parsed ||
      typeof parsed.preset !== "string" ||
      typeof parsed.savedAt !== "number" ||
      !parsed.lightVars ||
      !parsed.darkVars
    ) {
      window.localStorage.removeItem(DOCS_PRESET_STORAGE_KEY);
      clearRootThemePresetVars();
      return null;
    }
    if (now - parsed.savedAt > DOCS_PRESET_TTL_MS) {
      window.localStorage.removeItem(DOCS_PRESET_STORAGE_KEY);
      clearRootThemePresetVars();
      return null;
    }
    return parsed as StoredDocsThemePreset;
  } catch {
    return null;
  }
}

export function loadActiveDocsThemeConfig(): ThemePresetConfig | null {
  const stored = readStoredDocsThemePreset();
  if (!stored) return null;
  return decodeThemePreset(stored.preset);
}

/**
 * Persists the active theme preset for 1 hour across all documentation pages
 * and immediately applies its CSS tokens to `document.documentElement`.
 */
export function saveActiveDocsThemePreset(config: ThemePresetConfig): void {
  if (typeof window === "undefined") return;

  if (isDefaultThemeConfig(config)) {
    clearActiveDocsThemePreset();
    return;
  }

  const lightVars = buildScopedThemeVars(config, "light");
  const darkVars = buildScopedThemeVars(config, "dark");
  const payload: StoredDocsThemePreset = {
    preset: encodeThemePreset(config),
    savedAt: Date.now(),
    lightVars,
    darkVars,
  };

  try {
    window.localStorage.setItem(DOCS_PRESET_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage unavailable (private mode); still apply in-memory to root.
  }

  const polarity = getActivePolarity();
  applyThemeVarsToRoot(polarity === "dark" ? darkVars : lightVars);
  window.dispatchEvent(new CustomEvent(DOCS_PRESET_EVENT, { detail: payload }));
}

export function clearActiveDocsThemePreset(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DOCS_PRESET_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  clearRootThemePresetVars();
  window.dispatchEvent(new CustomEvent(DOCS_PRESET_EVENT, { detail: null }));
}

export function getDefaultDocsThemeConfig(): ThemePresetConfig {
  return { ...DEFAULT_THEME_CONFIG };
}

/**
 * Extracts inline CSS background properties when the active theme config
 * specifies a non-default surface pattern (`dots`, `hatch`, or `grid`).
 */
export function getSurfacePatternBackgroundStyle(
  vars: Record<string, string>,
): { backgroundImage: string; backgroundSize?: string } | undefined {
  const backgroundImage = vars["--usalyt-surface-pattern-image"];
  if (!backgroundImage || backgroundImage === "none") return undefined;
  const backgroundSize = vars["--usalyt-surface-pattern-size"];
  return backgroundSize ? { backgroundImage, backgroundSize } : { backgroundImage };
}

/**
 * Builds the `npx usalyt theme apply` CLI command reflecting every active
 * theme axis, including `--display-font`, `--border-style`,
 * `--surface-pattern`, and `--motion`.
 *
 * Always emits `--preset <namedId>` for exact named presets, and prepends
 * `--preset graphite` ahead of custom axis overrides so switching away from
 * a preset like `nothing` deterministically resets omitted orthogonal axes.
 */
export function buildThemeApplyCliCommand(config: ThemePresetConfig): string {
  const encoded = encodeThemePreset(config);
  const matchedNamedPreset = NAMED_THEME_PRESETS.find((preset) => preset.id === encoded);
  if (matchedNamedPreset) {
    return `npx usalyt theme apply --preset ${matchedNamedPreset.id}`;
  }

  const hasCustomSemantics = Boolean(
    config.semantic &&
    (config.semantic.success ||
      config.semantic.warning ||
      config.semantic.danger ||
      config.semantic.info),
  );

  if (hasCustomSemantics) {
    const safeEncoded = encoded.replace(/["'`$\\;\r\n]/g, "");
    return `npx usalyt theme apply --preset "${safeEncoded}"`;
  }

  const flags: string[] = ["--preset graphite"];
  if (config.base !== DEFAULT_THEME_CONFIG.base) {
    flags.push(`--base ${config.base}`);
  }
  if (config.accent !== DEFAULT_THEME_CONFIG.accent) {
    const cleanAccent = config.accent.replace(/["'`$\\;\r\n]/g, "");
    const accentArg = cleanAccent.startsWith("#") ? `"${cleanAccent}"` : cleanAccent;
    flags.push(`--accent ${accentArg}`);
  }
  if (config.radius !== DEFAULT_THEME_CONFIG.radius) {
    flags.push(`--radius ${config.radius}`);
  }
  if (config.density !== DEFAULT_THEME_CONFIG.density) {
    flags.push(`--density ${config.density}`);
  }
  if (config.font !== DEFAULT_THEME_CONFIG.font) {
    flags.push(`--font ${config.font}`);
  }
  if (config.defaultMode !== DEFAULT_THEME_CONFIG.defaultMode) {
    flags.push(`--mode ${config.defaultMode}`);
  }
  if (config.displayFont && config.displayFont !== "inherit") {
    flags.push(`--display-font ${config.displayFont}`);
  }
  if (config.borderStyle && config.borderStyle !== "hairline") {
    flags.push(`--border-style ${config.borderStyle}`);
  }
  if (config.surfacePattern && config.surfacePattern !== "none") {
    flags.push(`--surface-pattern ${config.surfacePattern}`);
  }
  if (config.motion && config.motion !== "tactile") {
    flags.push(`--motion ${config.motion}`);
  }

  return `npx usalyt theme apply ${flags.join(" ")}`;
}
