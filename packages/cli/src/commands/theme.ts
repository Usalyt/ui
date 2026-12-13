import { writeFileSync } from "node:fs";
import { defineCommand } from "citty";
import {
  CONFIG_FILE,
  ConfigError,
  configPathFor,
  readConfig,
  serializeConfig,
} from "../lib/config";
import { printError } from "../lib/output";
import { assertSafeWritableFile, resolveCwd, UnsafePathError } from "../lib/paths";
import { detectCssEntry, injectThemeStylesheet } from "../lib/project";
import { loadRegistry } from "../lib/registry";
import {
  applyThemePresetToCss,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  hasThemeFlags,
  NAMED_THEME_PRESETS,
  resolveConfigTheme,
  resolveThemeFromFlags,
  ThemeOptionError,
  toUsalytThemeConfig,
  type ThemePresetConfig,
} from "../lib/theme";

const applyThemeCommand = defineCommand({
  meta: {
    name: "apply",
    description: "Apply a theme preset, Theme Studio URL, or token overrides to usalyt-theme.css",
  },
  args: {
    preset: {
      type: "string",
      description:
        "Named theme preset (e.g. graphite, nothing, linear, console-dense, minimal-light, editorial-stone) or Theme Studio URL/query",
    },
    "from-url": {
      type: "string",
      description: "Theme Studio URL or query string to decode and apply",
    },
    cwd: {
      type: "string",
      description: "Target project directory (defaults to current working directory)",
    },
    base: {
      type: "string",
      description: "Surface base palette (graphite, nothing, linear, zinc, slate, stone)",
    },
    accent: {
      type: "string",
      description:
        "Primary accent (signal-orange, nothing-red, lavender, cobalt, emerald, amber, crimson, monochrome, or #RRGGBB)",
    },
    radius: {
      type: "string",
      description: "Border radius scale (none, sm, md, lg, xl)",
    },
    density: {
      type: "string",
      description: "Spacing density scale (compact, default, comfortable)",
    },
    font: {
      type: "string",
      description: "Sans font stack (inter, system, geist, jakarta)",
    },
    mode: {
      type: "string",
      description: "Default theme polarity (dark, light)",
    },
    "display-font": {
      type: "string",
      description: "Display font override (inherit, doto)",
    },
    "border-style": {
      type: "string",
      description: "Border and elevation style (hairline, crisp, stark)",
    },
    "surface-pattern": {
      type: "string",
      description: "Background surface texture pattern (none, dots, hatch, grid)",
    },
    motion: {
      type: "string",
      description: "Motion curve and duration profile (tactile, crisp, minimal, none)",
    },
  },
  async run({ args }) {
    let root: string;
    try {
      root = resolveCwd(args.cwd);
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    let config;
    try {
      config = readConfig(root);
    } catch (error) {
      if (error instanceof ConfigError) {
        printError(error.message);
        return;
      }
      throw error;
    }

    if (!config) {
      printError(`No ${CONFIG_FILE} found in ${root}. Run \`usalyt init\` first.`);
      return;
    }

    const flags = {
      preset: args.preset,
      fromUrl: args["from-url"],
      base: args.base,
      accent: args.accent,
      radius: args.radius,
      density: args.density,
      font: args.font,
      mode: args.mode,
      displayFont: args["display-font"],
      borderStyle: args["border-style"],
      surfacePattern: args["surface-pattern"],
      motion: args.motion,
    };

    if (!hasThemeFlags(flags)) {
      printError(
        "Pass --preset <name|query|url>, --from-url <url>, or at least one token flag (--base, --accent, --radius, --density, --font, --mode, --display-font, --border-style, --surface-pattern, --motion).",
      );
      return;
    }

    const currentStart: ThemePresetConfig = resolveConfigTheme(config) ?? DEFAULT_THEME_CONFIG;

    let resolvedTheme: ThemePresetConfig;
    try {
      resolvedTheme = resolveThemeFromFlags(flags, currentStart);
    } catch (error) {
      if (error instanceof ThemeOptionError) {
        printError(error.message);
        return;
      }
      throw error;
    }

    const cssEntry = config.tailwind?.css || detectCssEntry(root);
    try {
      const { registry } = loadRegistry();
      const themeItem = registry.items.find((item) => item.name === "theme");
      const themeContent = themeItem?.files[0]?.content;
      if (!themeContent) {
        printError("The packaged registry does not contain a theme stylesheet.");
        return;
      }

      const configTarget = configPathFor(root);
      assertSafeWritableFile(root, configTarget, CONFIG_FILE);

      const finalThemeCss = applyThemePresetToCss(themeContent, resolvedTheme);
      const result = injectThemeStylesheet({
        root,
        cssEntryRelative: cssEntry,
        themeCss: finalThemeCss,
        overwriteTheme: true,
      });

      const updatedConfig = {
        ...config,
        tailwind: {
          ...config.tailwind,
          css: cssEntry,
          baseColor: resolvedTheme.base,
        },
        theme: toUsalytThemeConfig(resolvedTheme),
      };
      writeFileSync(configTarget, serializeConfig(updatedConfig), "utf8");

      const presetCode = encodeThemePreset(resolvedTheme);
      console.log(`Applied theme preset "${presetCode}"`);
      console.log(`  theme: ${result.themeFile}`);
      console.log(`  config: ${CONFIG_FILE}`);
      if (result.cssUpdated) {
        console.log(`  updated: ${result.cssEntry}`);
      }
    } catch (error) {
      if (error instanceof UnsafePathError) {
        printError(error.message);
        return;
      }
      printError(`could not apply theme preset: ${(error as Error).message}`);
    }
  },
});

const listThemesCommand = defineCommand({
  meta: {
    name: "list",
    description: "List available curated theme presets",
  },
  args: {
    json: {
      type: "boolean",
      description: "Output theme presets as JSON",
    },
  },
  run({ args }) {
    if (args.json) {
      console.log(JSON.stringify({ presets: NAMED_THEME_PRESETS }, null, 2));
      return;
    }
    console.log("Available Usalyt theme presets:");
    for (const preset of NAMED_THEME_PRESETS) {
      console.log(`  ${preset.id.padEnd(18)} ${preset.description}`);
    }
  },
});

export const themeCommand = defineCommand({
  meta: {
    name: "theme",
    description: "List or apply Usalyt theme presets and design token overrides",
  },
  subCommands: {
    apply: applyThemeCommand,
    list: listThemesCommand,
  },
});
