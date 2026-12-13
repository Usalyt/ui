import { defineCommand } from "citty";
import pc from "picocolors";
import { collectRegistryDependencies } from "../lib/install";
import { printError } from "../lib/output";
import { formatVersionedSpec } from "../lib/project";
import { loadRegistry, type Registry } from "../lib/registry";

const PREVIEW_LINE_LIMIT = 40;

export const viewCommand = defineCommand({
  meta: {
    name: "view",
    description: "Inspect metadata, dependencies, and source preview of a registry item",
  },
  args: {
    name: {
      type: "positional",
      description: "Registry item name to inspect (e.g. button, auth-form)",
      required: false,
    },
    json: {
      type: "boolean",
      description: "Print full item metadata and source files as JSON",
    },
  },
  run({ args }) {
    const positionals = Array.isArray(args._)
      ? (args._ as unknown[]).map((value) => String(value).trim()).filter(Boolean)
      : [];
    const targetName = positionals[0] || (typeof args.name === "string" ? args.name.trim() : "");

    if (!targetName) {
      printError("no component specified. Usage: usalyt view <name>");
      return;
    }

    let registry: Registry;
    try {
      ({ registry } = loadRegistry());
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    const itemsByName = new Map(registry.items.map((item) => [item.name, item]));
    const item = itemsByName.get(targetName);
    if (!item) {
      printError(
        `unknown component: ${targetName}. Run "usalyt search" or "usalyt list" to see available items.`,
      );
      return;
    }

    const transitiveRegistryDependencies = collectRegistryDependencies(
      [item.name],
      itemsByName,
    ).filter((name) => name !== item.name);

    if (args.json) {
      const payload = {
        name: item.name,
        type: item.type,
        title: item.title,
        description: item.description,
        license: item.license,
        dependencies: item.dependencies ?? [],
        devDependencies: item.devDependencies ?? [],
        dependencyVersions: item.dependencyVersions ?? {},
        registryDependencies: item.registryDependencies ?? [],
        transitiveRegistryDependencies,
        files: item.files.map((file) => ({
          path: file.path,
          type: file.type,
          lines: file.content.split(/\r?\n/).length,
          content: file.content,
        })),
      };
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
      return;
    }

    console.log(`${pc.bold(item.title)} (${item.name})`);
    console.log(`Type: ${item.type}  |  License: ${item.license}`);
    console.log(`Description: ${item.description}`);

    const deps = (item.dependencies ?? []).map((dep) =>
      formatVersionedSpec(dep, item.dependencyVersions),
    );
    console.log(`Dependencies: ${deps.length > 0 ? deps.join(", ") : "none"}`);

    if (item.devDependencies && item.devDependencies.length > 0) {
      const devDeps = item.devDependencies.map((dep) =>
        formatVersionedSpec(dep, item.dependencyVersions),
      );
      console.log(`Dev dependencies: ${devDeps.join(", ")}`);
    }

    console.log(
      `Registry dependencies (direct): ${
        item.registryDependencies && item.registryDependencies.length > 0
          ? item.registryDependencies.join(", ")
          : "none"
      }`,
    );
    console.log(
      `Registry dependencies (transitive): ${
        transitiveRegistryDependencies.length > 0
          ? transitiveRegistryDependencies.join(", ")
          : "none"
      }`,
    );

    console.log(`Files (${item.files.length}):`);
    for (const file of item.files) {
      const lines = file.content.split(/\r?\n/);
      console.log(`  - ${file.path} (${lines.length} lines)`);
    }

    for (const file of item.files) {
      const lines = file.content.replace(/\r\n/g, "\n").split("\n");
      console.log("");
      console.log(pc.cyan(`--- ${file.path} ---`));
      const preview = lines.slice(0, PREVIEW_LINE_LIMIT);
      for (const line of preview) {
        console.log(line);
      }
      if (lines.length > PREVIEW_LINE_LIMIT) {
        console.log(
          pc.dim(
            `... (${lines.length - PREVIEW_LINE_LIMIT} more lines; pass --json for full source)`,
          ),
        );
      }
    }

    console.log("");
    console.log(`Install with: usalyt add ${item.name}`);
  },
});
