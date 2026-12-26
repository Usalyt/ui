import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { defineCommand } from "citty";
import { readConfig, defaultConfig, type UsalytConfig } from "../lib/config";
import {
  buildInstallPlan,
  UnknownItemsError,
  UnsupportedItemError,
  type InstallPlan,
} from "../lib/install";
import { printError } from "../lib/output";
import { resolveCwd, UnsafePathError } from "../lib/paths";
import {
  detectPackageManager,
  formatDevInstallArgs,
  formatDevInstallCommand,
  formatInstallArgs,
  formatInstallCommand,
  formatVersionedSpec,
  formatVersionHints,
  readInstalledDependencies,
  type PackageManager,
} from "../lib/project";
import { loadRegistry, RegistryLoadError, type Registry } from "../lib/registry";

function normalizePositionals(values: unknown[]): string[] {
  const names = values
    .map((value) => String(value))
    .flatMap((value) => value.split(/[\s,]+/))
    .map((value) => value.trim())
    .filter(Boolean);
  return [...new Set(names)];
}

async function promptForComponents(registry: Registry): Promise<string[]> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    console.log("Available Usalyt components and blocks:");
    for (const item of registry.items) {
      if (item.type === "registry:ui" || item.type === "registry:block") {
        console.log(`  - ${item.name} (${item.type})`);
      }
    }
    const answer = await rl.question(
      "Enter component name(s) separated by spaces or commas (leave blank to cancel): ",
    );
    return normalizePositionals([answer]);
  } finally {
    rl.close();
  }
}

async function confirmInstall(commands: string[]): Promise<boolean> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const label = commands.join(" && ");
    const answer = await rl.question(`Run "${label}" now? (y/N): `);
    return /^y(es)?$/i.test(answer.trim());
  } finally {
    rl.close();
  }
}

function runPackageInstall(root: string, pm: PackageManager, args: string[]): boolean {
  const result = spawnSync(pm, args, {
    cwd: root,
    stdio: "inherit",
  });
  if (result.error) {
    printError(`could not run ${pm}: ${result.error.message}`);
    return false;
  }
  if (result.status !== 0) {
    printError(`${pm} exited with status ${String(result.status)}.`);
    return false;
  }
  return true;
}

export const addCommand = defineCommand({
  meta: {
    name: "add",
    description: "Add registry components and their dependencies to your project",
  },
  args: {
    components: {
      type: "positional",
      description: "Name of the component(s) to add",
      required: false,
    },
    all: {
      type: "boolean",
      description: "Add every item in the registry",
      alias: "a",
    },
    yes: {
      type: "boolean",
      description: "Confirm dependency installation without prompting",
      alias: "y",
    },
    overwrite: {
      type: "boolean",
      description: "Replace existing files",
      alias: "o",
    },
    "dry-run": {
      type: "boolean",
      description: "Preview planned file writes and dependencies without modifying disk",
    },
    cwd: {
      type: "string",
      description: "Target project directory (defaults to current working directory)",
    },
    install: {
      type: "boolean",
      description: "Install missing npm dependencies using the detected package manager",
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

    let registry: Registry;
    try {
      ({ registry } = loadRegistry());
    } catch (error) {
      printError(error instanceof RegistryLoadError ? error.message : String(error));
      return;
    }

    const positionals = Array.isArray(args._) ? (args._ as unknown[]) : [];
    let targets = args.all
      ? [...registry.items.map((item) => item.name)].sort()
      : normalizePositionals(positionals);

    if (targets.length === 0) {
      const interactive =
        !args.yes && Boolean(process.stdin.isTTY) && Boolean(process.stdout.isTTY);
      if (interactive) {
        targets = await promptForComponents(registry);
        if (targets.length === 0) {
          console.log("Cancelled. No files were written.");
          return;
        }
      } else {
        printError("no components specified. Pass one or more component names or --all.");
        return;
      }
    }

    let config: UsalytConfig;
    try {
      config = readConfig(root) ?? defaultConfig();
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    let plan: InstallPlan;
    try {
      plan = buildInstallPlan({
        registry,
        config,
        root,
        targets,
        overwrite: Boolean(args.overwrite),
      });
    } catch (error) {
      if (error instanceof UnknownItemsError) {
        printError(`${error.message}.`);
        console.error('Run "usalyt list" to see the available components.');
      } else if (error instanceof UnsafePathError) {
        printError(error.message);
      } else if (error instanceof UnsupportedItemError) {
        printError(error.message);
      } else {
        printError((error as Error).message);
      }
      console.error("No files were written.");
      return;
    }

    if (plan.conflicts.length > 0) {
      printError("refusing to overwrite existing files without --overwrite:");
      for (const conflict of plan.conflicts) {
        console.error(`  - ${conflict}`);
      }
      console.error("No files were written.");
      return;
    }

    const installedItems = new Set(plan.writes.map((write) => write.item)).size;
    const requestedInstalled = targets.filter((t) =>
      plan.writes.some((write) => write.item === t),
    ).length;
    const dependencyCount = Math.max(0, installedItems - requestedInstalled);

    const installedPackages = readInstalledDependencies(root);
    const missingDependencies = plan.dependencies.filter((dep) => !installedPackages.has(dep));
    const missingDevDependencies = plan.devDependencies.filter(
      (dep) => !installedPackages.has(dep),
    );
    const hasMissingAny = missingDependencies.length > 0 || missingDevDependencies.length > 0;
    const hasDeclaredAny = plan.dependencies.length > 0 || plan.devDependencies.length > 0;

    const pm = detectPackageManager(root);
    const runtimeCommand =
      missingDependencies.length > 0 ? formatInstallCommand(pm, missingDependencies) : null;
    const devCommand =
      missingDevDependencies.length > 0
        ? formatDevInstallCommand(pm, missingDevDependencies)
        : null;
    const versionHints = formatVersionHints(
      [...missingDependencies, ...missingDevDependencies],
      plan.dependencyVersions,
    );

    if (args["dry-run"]) {
      console.log("Dry run — no files were written.");
      console.log(
        `Planned writes (${installedItems} item(s): ${requestedInstalled} requested, ${dependencyCount} registry dependencies):`,
      );
      for (const write of plan.writes) {
        console.log(`  + ${write.relativeDestination}`);
      }
      if (plan.skipped.length > 0) {
        console.log(`Planned skips (${plan.skipped.length} existing dependency file(s)):`);
        for (const skipped of plan.skipped) {
          console.log(`  = ${skipped.relativeDestination}`);
        }
      }
      if (!hasMissingAny) {
        console.log(
          !hasDeclaredAny
            ? "No npm dependencies required."
            : "All required npm dependencies are already installed.",
        );
      } else {
        if (runtimeCommand) {
          console.log(`Dependencies: ${runtimeCommand}`);
        }
        if (devCommand) {
          console.log(`Dev dependencies: ${devCommand}`);
        }
        if (versionHints.length > 0) {
          console.log(`Versions: ${versionHints.join(" ")}`);
        }
      }
      return;
    }

    try {
      for (const write of plan.writes) {
        mkdirSync(path.dirname(write.destination), { recursive: true });
        writeFileSync(write.destination, write.content, "utf8");
      }
    } catch (error) {
      printError(
        `could not write the planned files: ${(error as Error).message}. Some files may already have been written.`,
      );
      return;
    }

    console.log(
      `Installed ${installedItems} item(s) (${requestedInstalled} requested, ${dependencyCount} registry dependencies):`,
    );
    for (const write of plan.writes) {
      console.log(`  + ${write.relativeDestination}`);
    }
    if (plan.skipped.length > 0) {
      console.log(`Skipped ${plan.skipped.length} existing dependency file(s):`);
      for (const skipped of plan.skipped) {
        console.log(`  = ${skipped.relativeDestination}`);
      }
    }

    if (!hasMissingAny) {
      console.log(
        !hasDeclaredAny
          ? "No npm dependencies required."
          : "All required npm dependencies are already installed.",
      );
      return;
    }

    if (runtimeCommand) {
      console.log(`Dependencies: ${runtimeCommand}`);
    }
    if (devCommand) {
      console.log(`Dev dependencies: ${devCommand}`);
    }
    if (versionHints.length > 0) {
      console.log(`Versions: ${versionHints.join(" ")}`);
    }

    if (!args.install) {
      console.log(
        "Dependencies were not installed. Run the command above, or pass --install --yes to execute it.",
      );
      return;
    }

    const runtimeSpecs = missingDependencies.map((dep) =>
      formatVersionedSpec(dep, plan.dependencyVersions),
    );
    const devSpecs = missingDevDependencies.map((dep) =>
      formatVersionedSpec(dep, plan.dependencyVersions),
    );

    const installRuns: Array<{ display: string; args: string[] }> = [];
    if (runtimeSpecs.length > 0) {
      installRuns.push({
        display: formatInstallCommand(pm, runtimeSpecs),
        args: formatInstallArgs(pm, runtimeSpecs),
      });
    }
    if (devSpecs.length > 0) {
      installRuns.push({
        display: formatDevInstallCommand(pm, devSpecs),
        args: formatDevInstallArgs(pm, devSpecs),
      });
    }

    if (!args.yes) {
      if (process.stdin.isTTY && process.stdout.isTTY) {
        const confirmed = await confirmInstall(installRuns.map((entry) => entry.display));
        if (!confirmed) {
          console.log("Dependencies were not installed.");
          return;
        }
      } else {
        console.log(
          "Dependencies were not installed because consent was not confirmed. Pass --yes to execute the printed command.",
        );
        return;
      }
    }

    for (const entry of installRuns) {
      if (!runPackageInstall(root, pm, entry.args)) {
        return;
      }
    }
  },
});
