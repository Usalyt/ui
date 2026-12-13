import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { defineCommand } from "citty";
import pc from "picocolors";
import {
  CONFIG_FILE,
  ConfigError,
  configPathFor,
  readConfig,
  type UsalytConfig,
} from "../lib/config";
import { buildInstallPlan, resolveUtilsDestination } from "../lib/install";
import { detectMcpConfigs } from "../lib/mcp";
import { printError } from "../lib/output";
import { assertWithinRoot, resolveAliasWithinRoot, resolveCwd } from "../lib/paths";
import {
  detectCssEntry,
  detectFramework,
  detectPackageManager,
  detectTsconfigPathMapping,
  readDeclaredDependencies,
} from "../lib/project";
import { loadRegistry } from "../lib/registry";
import { applyThemePresetToCss, resolveConfigTheme } from "../lib/theme";

type DiagnosticStatus = "pass" | "warn" | "fail";

interface DiagnosticCheck {
  id: string;
  label: string;
  status: DiagnosticStatus;
  message: string;
  details?: Record<string, unknown>;
}

function formatBadge(status: DiagnosticStatus): string {
  if (status === "pass") return pc.green("PASS");
  if (status === "warn") return pc.yellow("WARN");
  return pc.red("FAIL");
}

export const doctorCommand = defineCommand({
  meta: {
    name: "doctor",
    description: "Run health diagnostics on your Usalyt project configuration and files",
  },
  args: {
    cwd: {
      type: "string",
      description: "Target project directory (defaults to current working directory)",
    },
    json: {
      type: "boolean",
      description: "Print structured JSON diagnostic output",
    },
  },
  run({ args }) {
    let root: string;
    try {
      root = resolveCwd(args.cwd);
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    const frameworkInfo = detectFramework(root);
    const pm = detectPackageManager(root);
    const tsconfigPaths = detectTsconfigPathMapping(root);
    const checks: DiagnosticCheck[] = [];

    // 1. usalyt.json validity & alias containment
    let config: UsalytConfig | null = null;
    const configPath = configPathFor(root);
    try {
      config = readConfig(root);
      if (!config) {
        checks.push({
          id: "config",
          label: "Configuration (usalyt.json)",
          status: "fail",
          message: `${CONFIG_FILE} not found. Run \`usalyt init\` to configure this project.`,
          details: { path: CONFIG_FILE, exists: false },
        });
      } else {
        resolveAliasWithinRoot(root, config.aliases.components, "components", tsconfigPaths);
        if (config.aliases.blocks) {
          resolveAliasWithinRoot(root, config.aliases.blocks, "blocks", tsconfigPaths);
        }
        resolveUtilsDestination(root, config.aliases.utils, tsconfigPaths);
        checks.push({
          id: "config",
          label: "Configuration (usalyt.json)",
          status: "pass",
          message: `${CONFIG_FILE} is valid (framework: ${frameworkInfo.framework}, rsc: ${String(config.rsc !== false)}).`,
          details: {
            path: CONFIG_FILE,
            exists: true,
            hasSchema: Boolean(config.$schema),
            rsc: config.rsc !== false,
          },
        });
      }
    } catch (error) {
      config = null;
      const reason = error instanceof ConfigError ? error.message : (error as Error).message;
      checks.push({
        id: "config",
        label: "Configuration (usalyt.json)",
        status: "fail",
        message: reason,
        details: {
          path: path.relative(root, configPath) || CONFIG_FILE,
          exists: existsSync(configPath),
        },
      });
    }

    // 2. utils file existence
    if (!config) {
      checks.push({
        id: "utils",
        label: "Utilities (cn helper)",
        status: "warn",
        message: "Skipped utils check because usalyt.json is missing or invalid.",
      });
    } else {
      try {
        const utilsDest = resolveUtilsDestination(root, config.aliases.utils, tsconfigPaths);
        const relUtils = path.relative(root, utilsDest).split(path.sep).join("/");
        if (existsSync(utilsDest)) {
          checks.push({
            id: "utils",
            label: "Utilities (cn helper)",
            status: "pass",
            message: `Found utils file at ${relUtils}.`,
            details: { path: relUtils, exists: true },
          });
        } else {
          checks.push({
            id: "utils",
            label: "Utilities (cn helper)",
            status: "fail",
            message: `Utils file missing at ${relUtils}. Run \`usalyt init --overwrite\` or \`usalyt add utils\`.`,
            details: { path: relUtils, exists: false },
          });
        }
      } catch (error) {
        checks.push({
          id: "utils",
          label: "Utilities (cn helper)",
          status: "fail",
          message: (error as Error).message,
        });
      }
    }

    // 3. CSS entry + @import "./usalyt-theme.css"
    const cssEntryRel = (config?.tailwind?.css || detectCssEntry(root, frameworkInfo))
      .replace(/\\/g, "/")
      .replace(/^\.?\//, "");
    try {
      const cssEntryAbs = path.resolve(root, cssEntryRel);
      assertWithinRoot(root, cssEntryAbs, "tailwind.css");
      const themeAbs = path.join(path.dirname(cssEntryAbs), "usalyt-theme.css");
      assertWithinRoot(root, themeAbs, "theme stylesheet");
      const themeRel = path.relative(root, themeAbs).split(path.sep).join("/");

      const cssExists = existsSync(cssEntryAbs);
      const themeExists = existsSync(themeAbs);

      if (!cssExists) {
        checks.push({
          id: "css",
          label: "Theme stylesheet & CSS entry",
          status: "fail",
          message: `CSS entry not found at ${cssEntryRel}. Run \`usalyt init\` to configure Tailwind theme tokens.`,
          details: {
            cssEntry: cssEntryRel,
            cssExists,
            themeFile: themeRel,
            themeExists,
            hasImport: false,
          },
        });
      } else {
        const cssContent = readFileSync(cssEntryAbs, "utf8");
        const hasImport =
          /@import\s+["']\.\/usalyt-theme\.css["']/.test(cssContent) ||
          cssContent.includes("usalyt-theme.css");

        if (hasImport && themeExists) {
          checks.push({
            id: "css",
            label: "Theme stylesheet & CSS entry",
            status: "pass",
            message: `${cssEntryRel} imports ./usalyt-theme.css and ${themeRel} exists.`,
            details: {
              cssEntry: cssEntryRel,
              cssExists,
              themeFile: themeRel,
              themeExists,
              hasImport,
            },
          });
        } else if (!hasImport && !themeExists) {
          checks.push({
            id: "css",
            label: "Theme stylesheet & CSS entry",
            status: "warn",
            message: `${cssEntryRel} is missing @import "./usalyt-theme.css" and ${themeRel} does not exist. Run \`usalyt init --overwrite\` or \`usalyt theme apply\`.`,
            details: {
              cssEntry: cssEntryRel,
              cssExists,
              themeFile: themeRel,
              themeExists,
              hasImport,
            },
          });
        } else if (!hasImport) {
          checks.push({
            id: "css",
            label: "Theme stylesheet & CSS entry",
            status: "warn",
            message: `${cssEntryRel} does not import ./usalyt-theme.css. Add \`@import "./usalyt-theme.css";\`.`,
            details: {
              cssEntry: cssEntryRel,
              cssExists,
              themeFile: themeRel,
              themeExists,
              hasImport,
            },
          });
        } else {
          checks.push({
            id: "css",
            label: "Theme stylesheet & CSS entry",
            status: "warn",
            message: `${cssEntryRel} references usalyt-theme.css, but ${themeRel} is missing. Run \`usalyt theme apply\`.`,
            details: {
              cssEntry: cssEntryRel,
              cssExists,
              themeFile: themeRel,
              themeExists,
              hasImport,
            },
          });
        }
      }
    } catch (error) {
      checks.push({
        id: "css",
        label: "Theme stylesheet & CSS entry",
        status: "fail",
        message: (error as Error).message,
      });
    }

    // 4. Tailwind CSS dependency
    const pkgInfo = readDeclaredDependencies(root);
    if (!pkgInfo.exists) {
      checks.push({
        id: "tailwind",
        label: "Tailwind CSS dependency",
        status: "warn",
        message: "package.json not found; could not verify tailwindcss dependency.",
        details: { packageJsonExists: false, installed: false },
      });
    } else if (pkgInfo.dependencies.has("tailwindcss")) {
      const version = pkgInfo.dependencies.get("tailwindcss") || "declared";
      checks.push({
        id: "tailwind",
        label: "Tailwind CSS dependency",
        status: "pass",
        message: `tailwindcss (${version}) is declared in package.json.`,
        details: { packageJsonExists: true, installed: true, version },
      });
    } else {
      checks.push({
        id: "tailwind",
        label: "Tailwind CSS dependency",
        status: "warn",
        message:
          "tailwindcss is not declared in package.json. Install tailwindcss v4 for Usalyt theme tokens.",
        details: { packageJsonExists: true, installed: false },
      });
    }

    // 5. Local component drift count
    if (!config) {
      checks.push({
        id: "drift",
        label: "Local component drift",
        status: "warn",
        message: "Skipped drift check because usalyt.json is missing or invalid.",
      });
    } else {
      try {
        const { registry } = loadRegistry();
        const plan = buildInstallPlan({
          registry,
          config,
          root,
          targets: registry.items.map((item) => item.name),
          overwrite: true,
          tsconfigPaths,
        });
        const configuredTheme = resolveConfigTheme(config);

        let checkedFiles = 0;
        const driftedFiles: string[] = [];
        for (const file of plan.writes) {
          if (!existsSync(file.destination)) continue;
          checkedFiles += 1;
          const localContent = readFileSync(file.destination, "utf8");
          const expectedContent =
            file.item === "theme" && configuredTheme
              ? applyThemePresetToCss(file.content, configuredTheme)
              : file.content;
          if (localContent !== expectedContent) {
            driftedFiles.push(file.relativeDestination);
          }
        }

        if (checkedFiles === 0) {
          checks.push({
            id: "drift",
            label: "Local component drift",
            status: "pass",
            message: "No local registry files installed yet (0 drifted).",
            details: { checked: 0, drifted: 0, files: [] },
          });
        } else if (driftedFiles.length === 0) {
          checks.push({
            id: "drift",
            label: "Local component drift",
            status: "pass",
            message: `All ${checkedFiles} installed registry file(s) match the packaged registry (0 drifted).`,
            details: { checked: checkedFiles, drifted: 0, files: [] },
          });
        } else {
          checks.push({
            id: "drift",
            label: "Local component drift",
            status: "warn",
            message: `${driftedFiles.length} of ${checkedFiles} installed registry file(s) differ from the packaged registry. Run \`usalyt diff\` to inspect.`,
            details: { checked: checkedFiles, drifted: driftedFiles.length, files: driftedFiles },
          });
        }
      } catch (error) {
        checks.push({
          id: "drift",
          label: "Local component drift",
          status: "fail",
          message: `Could not evaluate component drift: ${(error as Error).message}`,
        });
      }
    }

    // 6. Detected MCP client config(s)
    const detectedMcp = detectMcpConfigs(root);
    const configuredMcp = detectedMcp.filter((entry) => entry.hasUsalytServer);
    if (configuredMcp.length > 0) {
      const summaryList = configuredMcp
        .map((entry) => `${entry.client} (${entry.relativePath})`)
        .join(", ");
      checks.push({
        id: "mcp",
        label: "MCP client configuration",
        status: "pass",
        message: `Detected Usalyt MCP configuration in: ${summaryList}.`,
        details: {
          configured: configuredMcp.map((entry) => ({
            client: entry.client,
            path: entry.relativePath,
          })),
          detectedFiles: detectedMcp.map((entry) => entry.relativePath),
        },
      });
    } else {
      checks.push({
        id: "mcp",
        label: "MCP client configuration",
        status: "warn",
        message:
          "No Usalyt MCP client configuration detected. Run `usalyt mcp init` to configure your AI editor.",
        details: {
          configured: [],
          detectedFiles: detectedMcp.map((entry) => entry.relativePath),
        },
      });
    }

    const summary = {
      pass: checks.filter((c) => c.status === "pass").length,
      warn: checks.filter((c) => c.status === "warn").length,
      fail: checks.filter((c) => c.status === "fail").length,
    };
    const ok = summary.fail === 0;

    if (args.json) {
      process.stdout.write(
        `${JSON.stringify(
          {
            cwd: root,
            framework: frameworkInfo.framework,
            packageManager: pm,
            ok,
            summary,
            checks,
          },
          null,
          2,
        )}\n`,
      );
    } else {
      console.log(`Usalyt Doctor (${root})`);
      console.log(`Framework: ${frameworkInfo.framework}  |  Package manager: ${pm}`);
      console.log("");
      for (const check of checks) {
        console.log(`  [${formatBadge(check.status)}] ${pc.bold(check.label)}: ${check.message}`);
      }
      console.log("");
      console.log(
        `Summary: ${summary.pass} passed, ${summary.warn} warning(s), ${summary.fail} failed.`,
      );
    }

    if (!ok) {
      process.exitCode = 1;
    }
  },
});
