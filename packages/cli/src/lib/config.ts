import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const CONFIG_FILE = "usalyt.json";
export const CONFIG_SCHEMA_URL = "https://usalyt.dev/schema/usalyt.json";

export interface UsalytThemeConfig {
  preset?: string;
  base?: string;
  accent?: string;
  radius?: string;
  density?: string;
  font?: string;
  defaultMode?: string;
  displayFont?: string;
  borderStyle?: string;
  surfacePattern?: string;
  motion?: string;
}

export interface UsalytConfig {
  $schema?: string;
  style?: string;
  rsc?: boolean;
  tsx?: boolean;
  tailwind?: {
    config?: string;
    css?: string;
    baseColor?: string;
  };
  theme?: UsalytThemeConfig;
  aliases: {
    components: string;
    blocks?: string;
    utils: string;
  };
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

/**
 * Aliases are root-relative destinations. A leading `@/` or `~/` is accepted
 * for readability and is equivalent to the consumer root. The CLI rejects
 * absolute aliases and any alias that normalizes outside the root.
 */
export function defaultConfig(): UsalytConfig {
  return {
    $schema: CONFIG_SCHEMA_URL,
    style: "default",
    rsc: true,
    tsx: true,
    tailwind: {
      config: "",
      css: "src/styles/globals.css",
      baseColor: "neutral",
    },
    aliases: {
      components: "@/src/components/ui",
      utils: "@/src/lib/utils",
    },
  };
}

export function configPathFor(root: string): string {
  return path.join(root, CONFIG_FILE);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function requireAlias(aliases: Record<string, unknown>, key: "components" | "utils"): string {
  const value = aliases[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new ConfigError(`${CONFIG_FILE} must define a non-empty "aliases.${key}" string.`);
  }
  return value;
}

/** Read `usalyt.json` from the consumer root, or return null when absent. */
export function readConfig(root: string): UsalytConfig | null {
  const configPath = configPathFor(root);
  if (!existsSync(configPath)) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(configPath, "utf8"));
  } catch (error) {
    throw new ConfigError(`${configPath} is not valid JSON: ${(error as Error).message}`);
  }
  if (!isRecord(parsed)) {
    throw new ConfigError(`${configPath} must contain a JSON object.`);
  }
  if (!isRecord(parsed.aliases)) {
    throw new ConfigError(`${configPath} must contain an "aliases" object.`);
  }

  const defaults = defaultConfig();
  const parsedTheme = isRecord(parsed.theme)
    ? {
        ...(typeof parsed.theme.preset === "string" ? { preset: parsed.theme.preset } : {}),
        ...(typeof parsed.theme.base === "string" ? { base: parsed.theme.base } : {}),
        ...(typeof parsed.theme.accent === "string" ? { accent: parsed.theme.accent } : {}),
        ...(typeof parsed.theme.radius === "string" ? { radius: parsed.theme.radius } : {}),
        ...(typeof parsed.theme.density === "string" ? { density: parsed.theme.density } : {}),
        ...(typeof parsed.theme.font === "string" ? { font: parsed.theme.font } : {}),
        ...(typeof parsed.theme.defaultMode === "string"
          ? { defaultMode: parsed.theme.defaultMode }
          : {}),
        ...(typeof parsed.theme.displayFont === "string"
          ? { displayFont: parsed.theme.displayFont }
          : {}),
        ...(typeof parsed.theme.borderStyle === "string"
          ? { borderStyle: parsed.theme.borderStyle }
          : {}),
        ...(typeof parsed.theme.surfacePattern === "string"
          ? { surfacePattern: parsed.theme.surfacePattern }
          : {}),
        ...(typeof parsed.theme.motion === "string" ? { motion: parsed.theme.motion } : {}),
      }
    : undefined;

  return {
    ...(typeof parsed.$schema === "string" ? { $schema: parsed.$schema } : {}),
    style: typeof parsed.style === "string" ? parsed.style : defaults.style,
    rsc: typeof parsed.rsc === "boolean" ? parsed.rsc : defaults.rsc,
    tsx: typeof parsed.tsx === "boolean" ? parsed.tsx : defaults.tsx,
    tailwind: isRecord(parsed.tailwind)
      ? {
          config:
            typeof parsed.tailwind.config === "string"
              ? parsed.tailwind.config
              : defaults.tailwind!.config,
          css:
            typeof parsed.tailwind.css === "string" ? parsed.tailwind.css : defaults.tailwind!.css,
          baseColor:
            typeof parsed.tailwind.baseColor === "string"
              ? parsed.tailwind.baseColor
              : defaults.tailwind!.baseColor,
        }
      : defaults.tailwind,
    ...(parsedTheme && Object.keys(parsedTheme).length > 0 ? { theme: parsedTheme } : {}),
    aliases: {
      components: requireAlias(parsed.aliases, "components"),
      ...(typeof parsed.aliases.blocks === "string" && parsed.aliases.blocks.trim() !== ""
        ? { blocks: parsed.aliases.blocks }
        : {}),
      utils: requireAlias(parsed.aliases, "utils"),
    },
  };
}

export function serializeConfig(config: UsalytConfig): string {
  return `${JSON.stringify(config, null, 2)}\n`;
}
