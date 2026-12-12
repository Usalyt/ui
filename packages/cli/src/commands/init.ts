import { existsSync, lstatSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { defineCommand } from "citty";
import {
  CONFIG_FILE,
  configPathFor,
  defaultConfig,
  serializeConfig,
  type UsalytConfig,
} from "../lib/config";
import { printError } from "../lib/output";
import { UnsafePathError } from "../lib/paths";
import {
  detectCssEntry,
  detectTsconfigPathMapping,
  injectThemeStylesheet,
  type TsconfigPathMapping,
} from "../lib/project";
import { loadRegistry } from "../lib/registry";
import {
  applyThemePresetToCss,
  encodeThemePreset,
  hasThemeFlags,
  isDefaultThemeConfig,
  resolveThemeFromFlags,
  ThemeOptionError,
  toUsalytThemeConfig,
  type ThemePresetConfig,
} from "../lib/theme";

function aliasFromPath(
  value: string,
  stripExtension = false,
  tsconfigPaths?: TsconfigPathMapping | null,
): string {
  const normalized = value
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "");
  const withoutExtension = stripExtension ? normalized.replace(/\.(tsx?|jsx?)$/, "") : normalized;
  if (tsconfigPaths && tsconfigPaths.targetDir !== "") {
    if (withoutExtension.startsWith(`${tsconfigPaths.targetDir}/`)) {
      return `${tsconfigPaths.prefix}${withoutExtension.slice(tsconfigPaths.targetDir.length + 1)}`;
    }
  }
  const prefix = tsconfigPaths?.prefix ?? "@/";
  return `${prefix}${withoutExtension}`;
}

async function promptForConfig(
  defaults: UsalytConfig,
  detectedCss: string,
  tsconfigPaths: TsconfigPathMapping | null,
): Promise<UsalytConfig> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const defaultComponents = defaults.aliases.components.replace(/^@\//, "");
    const defaultUtils = `${defaults.aliases.utils.replace(/^@\//, "")}.ts`;

    const componentsAnswer = await rl.question(
      `Components directory (relative to the project root) [${defaultComponents}]: `,
    );
    const utilsAnswer = await rl.question(
      `Utils file (relative to the project root) [${defaultUtils}]: `,
    );
    const cssAnswer = await rl.question(
      `Global Tailwind CSS file (relative to the project root) [${detectedCss}]: `,
    );

    const componentsPath = componentsAnswer.trim() || defaultComponents;
    const utilsPath = utilsAnswer.trim() || defaultUtils;
    const cssPath = cssAnswer.trim() || detectedCss;

    return {
      ...defaults,
      tailwind: {
        ...defaults.tailwind,
        css: cssPath,
      },
      aliases: {
        components: aliasFromPath(componentsPath, false, tsconfigPaths),
        utils: aliasFromPath(utilsPath, true, tsconfigPaths),
      },
    };
  } finally {
    rl.close();
  }
}

export const initCommand = defineCommand({
  meta: {
    name: "init",
    description: "Create usalyt.json and set up the Usalyt Tailwind v4 theme tokens",
  },
  args: {
    yes: {
      type: "boolean",
      description: "Use detected defaults without prompting",
      alias: "y",
    },
    overwrite: {
      type: "boolean",
      description: "Replace an existing usalyt.json and theme stylesheet",
      alias: "o",
    },
    "no-theme": {
      type: "boolean",
      description: "Skip writing usalyt-theme.css and updating the Tailwind CSS entry",
    },
    preset: {
      type: "string",
      description:
        "Named theme preset (e.g. linear, console-dense, minimal-light) or Theme Studio URL/query",
    },
    base: {
      type: "string",
      description: "Surface base palette (linear, zinc, slate, stone)",
    },
    accent: {
      type: "string",
      description:
        "Primary accent (lavender, cobalt, emerald, amber, crimson, monochrome, or #RRGGBB)",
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
  },
  async run({ args }) {
    const root = process.cwd();
    const configPath = configPathFor(root);

    let resolvedTheme: ThemePresetConfig;
    try {
      resolvedTheme = resolveThemeFromFlags({
        preset: args.preset,
        base: args.base,
        accent: args.accent,
        radius: args.radius,
        density: args.density,
        font: args.font,
        mode: args.mode,
      });
    } catch (error) {
      if (error instanceof ThemeOptionError) {
        printError(error.message);
        return;
      }
      throw error;
    }

    if (existsSync(configPath) && !args.overwrite) {
      printError(`${CONFIG_FILE} already exists at ${configPath}. Pass --overwrite to replace it.`);
      return;
    }

    try {
      if (lstatSync(configPath).isSymbolicLink()) {
        printError(
          `${CONFIG_FILE} at ${configPath} is a symbolic link. Remove the link and run init again.`,
        );
        return;
      }
    } catch {
      // The configuration file does not exist yet.
    }

    const defaults = defaultConfig();
    const detectedCss = detectCssEntry(root);
    const tsconfigPaths = detectTsconfigPathMapping(root);
    const interactive = !args.yes && Boolean(process.stdin.isTTY) && Boolean(process.stdout.isTTY);

    const themeCustomized =
      hasThemeFlags({
        preset: args.preset,
        base: args.base,
        accent: args.accent,
        radius: args.radius,
        density: args.density,
        font: args.font,
        mode: args.mode,
      }) || !isDefaultThemeConfig(resolvedTheme);

    const baseConfig: UsalytConfig = {
      ...defaults,
      tailwind: {
        ...defaults.tailwind,
        css: detectedCss,
        baseColor: themeCustomized ? resolvedTheme.base : defaults.tailwind?.baseColor,
      },
      ...(themeCustomized ? { theme: toUsalytThemeConfig(resolvedTheme) } : {}),
      aliases: tsconfigPaths
        ? {
            components: aliasFromPath("src/components/ui", false, tsconfigPaths),
            utils: aliasFromPath("src/lib/utils", true, tsconfigPaths),
          }
        : defaults.aliases,
    };

    const promptedConfig = interactive
      ? await promptForConfig(defaults, detectedCss, tsconfigPaths)
      : baseConfig;
    const config: UsalytConfig = themeCustomized
      ? {
          ...promptedConfig,
          tailwind: {
            ...promptedConfig.tailwind,
            baseColor: resolvedTheme.base,
          },
          theme: toUsalytThemeConfig(resolvedTheme),
        }
      : promptedConfig;

    try {
      writeFileSync(configPath, serializeConfig(config), "utf8");
    } catch (error) {
      printError(`could not write ${configPath}: ${(error as Error).message}`);
      return;
    }
    console.log(`Created ${CONFIG_FILE} at ${configPath}`);
    console.log(`  components: ${config.aliases.components}`);
    console.log(`  utils: ${config.aliases.utils}`);
    if (config.tailwind?.css) {
      console.log(`  css: ${config.tailwind.css}`);
    }
    if (themeCustomized) {
      console.log(`  preset: ${encodeThemePreset(resolvedTheme)}`);
    }

    if (args["no-theme"]) {
      return;
    }

    try {
      const { registry } = loadRegistry();
      const themeItem = registry.items.find((item) => item.name === "theme");
      const themeContent = themeItem?.files[0]?.content;
      if (themeContent && config.tailwind?.css) {
        const finalThemeCss = applyThemePresetToCss(themeContent, resolvedTheme);
        const result = injectThemeStylesheet({
          root,
          cssEntryRelative: config.tailwind.css,
          themeCss: finalThemeCss,
          overwriteTheme: Boolean(args.overwrite),
        });
        console.log(`  theme: ${result.themeFile}`);
        if (result.cssUpdated) {
          console.log(`  updated: ${result.cssEntry}`);
        }
      }
    } catch (error) {
      if (error instanceof UnsafePathError) {
        printError(error.message);
        return;
      }
      printError(`could not set up theme stylesheet: ${(error as Error).message}`);
    }
  },
});
