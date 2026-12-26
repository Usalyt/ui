import { existsSync, readFileSync } from "node:fs";
import { defineCommand } from "citty";
import pc from "picocolors";
import { defaultConfig, readConfig, type UsalytConfig } from "../lib/config";
import { computeUnifiedDiff, type UnifiedHunk } from "../lib/diff";
import { buildInstallPlan, UnknownItemsError } from "../lib/install";
import { printError } from "../lib/output";
import { resolveCwd } from "../lib/paths";
import { loadRegistry, RegistryLoadError, type Registry } from "../lib/registry";
import { applyThemePresetToCss, resolveConfigTheme } from "../lib/theme";

const DEFAULT_DIFF_LINE_LIMIT = 40;

interface DiffFileReport {
  item: string;
  path: string;
  status: "up-to-date" | "modified" | "missing";
  additions: number;
  deletions: number;
  hunks: UnifiedHunk[];
  patch: string;
}

function colorizeDiffLine(line: string): string {
  if (line.startsWith("@@")) {
    return pc.cyan(line);
  }
  if (line.startsWith("-")) {
    return pc.red(line);
  }
  if (line.startsWith("+")) {
    return pc.green(line);
  }
  return pc.dim(line);
}

export const diffCommand = defineCommand({
  meta: {
    name: "diff",
    description: "Compare local installed components against the packaged registry",
  },
  args: {
    components: {
      type: "positional",
      description: "Component name(s) to compare (defaults to all installed items)",
      required: false,
    },
    full: {
      type: "boolean",
      description: "Show all diff lines without truncating long patches",
    },
    "exit-code": {
      type: "boolean",
      description: "Exit with code 1 when differences or missing files are detected",
    },
    json: {
      type: "boolean",
      description: "Print a structured machine-readable JSON diff report",
    },
    cwd: {
      type: "string",
      description: "Target project directory (defaults to current working directory)",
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

    let registry: Registry;
    try {
      ({ registry } = loadRegistry());
    } catch (error) {
      printError(error instanceof RegistryLoadError ? error.message : String(error));
      return;
    }

    let config: UsalytConfig;
    try {
      config = readConfig(root) ?? defaultConfig();
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    const positionals = Array.isArray(args._)
      ? (args._ as unknown[]).map((v) => String(v).trim()).filter(Boolean)
      : [];
    const targets =
      positionals.length > 0 ? [...new Set(positionals)] : registry.items.map((item) => item.name);

    let plan;
    try {
      plan = buildInstallPlan({
        registry,
        config,
        root,
        targets,
        overwrite: true,
      });
    } catch (error) {
      if (error instanceof UnknownItemsError) {
        printError(`${error.message}.`);
      } else {
        printError((error as Error).message);
      }
      return;
    }

    const targetSet = new Set(targets);
    const inspected = plan.writes.filter((entry) => targetSet.has(entry.item));
    const configuredTheme = resolveConfigTheme(config);

    let checked = 0;
    let changed = 0;
    let upToDate = 0;
    let modified = 0;
    let missing = 0;
    const reports: DiffFileReport[] = [];

    for (const file of inspected) {
      if (!existsSync(file.destination)) {
        if (positionals.length > 0) {
          missing += 1;
          changed += 1;
          reports.push({
            item: file.item,
            path: file.relativeDestination,
            status: "missing",
            additions: 0,
            deletions: 0,
            hunks: [],
            patch: "",
          });
          if (!args.json) {
            console.log(`${pc.yellow("missing")} ${file.relativeDestination}`);
          }
        }
        continue;
      }

      checked += 1;
      const localContent = readFileSync(file.destination, "utf8");
      const expectedContent =
        file.item === "theme" && configuredTheme
          ? applyThemePresetToCss(file.content, configuredTheme)
          : file.content;

      if (localContent === expectedContent) {
        upToDate += 1;
        reports.push({
          item: file.item,
          path: file.relativeDestination,
          status: "up-to-date",
          additions: 0,
          deletions: 0,
          hunks: [],
          patch: "",
        });
        if (!args.json && positionals.length > 0) {
          console.log(`${pc.green("up to date")} ${file.relativeDestination}`);
        }
        continue;
      }

      modified += 1;
      changed += 1;
      const diff = computeUnifiedDiff(localContent, expectedContent, {
        filePath: file.relativeDestination,
      });
      reports.push({
        item: file.item,
        path: file.relativeDestination,
        status: "modified",
        additions: diff.additions,
        deletions: diff.deletions,
        hunks: diff.hunks,
        patch: diff.patch,
      });

      if (!args.json) {
        console.log(`${pc.yellow("modified")} ${file.relativeDestination}`);
        const linesToRender = args.full ? diff.lines : diff.lines.slice(0, DEFAULT_DIFF_LINE_LIMIT);
        for (const line of linesToRender) {
          console.log(`  ${colorizeDiffLine(line)}`);
        }
        if (!args.full && diff.lines.length > DEFAULT_DIFF_LINE_LIMIT) {
          console.log(
            `  ... (${diff.lines.length - DEFAULT_DIFF_LINE_LIMIT} more diff lines; pass --full to show all)`,
          );
        }
      }
    }

    if (args.json) {
      process.stdout.write(
        `${JSON.stringify(
          {
            cwd: root,
            checked,
            changed,
            upToDate,
            modified,
            missing,
            files: reports,
          },
          null,
          2,
        )}\n`,
      );
    } else if (checked === 0 && positionals.length === 0) {
      console.log("No installed Usalyt registry files found.");
    } else if (changed === 0) {
      console.log(`All ${checked} checked file(s) are up to date.`);
    }

    if (args["exit-code"] && changed > 0) {
      process.exitCode = 1;
    }
  },
});
