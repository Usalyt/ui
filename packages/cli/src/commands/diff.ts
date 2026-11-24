import { existsSync, readFileSync } from "node:fs";
import { defineCommand } from "citty";
import pc from "picocolors";
import { defaultConfig, readConfig, type UsalytConfig } from "../lib/config";
import { buildInstallPlan, UnknownItemsError } from "../lib/install";
import { printError } from "../lib/output";
import { loadRegistry, RegistryLoadError, type Registry } from "../lib/registry";

function renderLineDiff(localText: string, registryText: string): string[] {
  const localLines = localText.split(/\r?\n/);
  const registryLines = registryText.split(/\r?\n/);
  const max = Math.max(localLines.length, registryLines.length);
  const diff: string[] = [];

  for (let i = 0; i < max; i += 1) {
    const localLine = localLines[i];
    const registryLine = registryLines[i];
    if (localLine === registryLine) continue;
    if (localLine !== undefined) {
      diff.push(pc.red(`- L${i + 1}: ${localLine}`));
    }
    if (registryLine !== undefined) {
      diff.push(pc.green(`+ L${i + 1}: ${registryLine}`));
    }
  }
  return diff;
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
  },
  run({ args }) {
    const root = process.cwd();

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
      positionals.length > 0
        ? [...new Set(positionals)]
        : registry.items.map((item) => item.name);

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

    let checked = 0;
    let changed = 0;

    for (const file of inspected) {
      if (!existsSync(file.destination)) {
        if (positionals.length > 0) {
          console.log(`${pc.yellow("missing")} ${file.relativeDestination}`);
          changed += 1;
        }
        continue;
      }

      checked += 1;
      const localContent = readFileSync(file.destination, "utf8");
      if (localContent === file.content) {
        if (positionals.length > 0) {
          console.log(`${pc.green("up to date")} ${file.relativeDestination}`);
        }
        continue;
      }

      changed += 1;
      console.log(`${pc.yellow("modified")} ${file.relativeDestination}`);
      const lines = renderLineDiff(localContent, file.content);
      for (const line of lines.slice(0, 40)) {
        console.log(`  ${line}`);
      }
      if (lines.length > 40) {
        console.log(`  ... (${lines.length - 40} more diff lines)`);
      }
    }

    if (checked === 0 && positionals.length === 0) {
      console.log("No installed Usalyt registry files found.");
      return;
    }

    if (changed === 0) {
      console.log(`All ${checked} checked file(s) are up to date.`);
    }
  },
});
