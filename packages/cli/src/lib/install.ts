import { lstatSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import type { UsalytConfig } from "./config";
import { rewriteRelativeImports } from "./imports";
import { assertWithinRoot, isWithinRoot, resolveAliasWithinRoot, UnsafePathError } from "./paths";
import { detectTsconfigPathMapping, type TsconfigPathMapping } from "./project";
import type { Registry, RegistryItem } from "./registry";

export class UnknownItemsError extends Error {
  readonly names: string[];

  constructor(names: string[]) {
    super(`unknown component(s): ${names.join(", ")}`);
    this.name = "UnknownItemsError";
    this.names = names;
  }
}

export class UnsupportedItemError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedItemError";
  }
}

export interface PlannedWrite {
  item: string;
  destination: string;
  relativeDestination: string;
  content: string;
}

export interface InstallPlan {
  writes: PlannedWrite[];
  skipped: PlannedWrite[];
  dependencies: string[];
  devDependencies: string[];
  dependencyVersions: Record<string, string>;
  conflicts: string[];
}

const SAFE_ITEM_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_FILE_BASENAME = /^[A-Za-z0-9._-]+$/;
const REWRITE_EXTENSIONS = /\.(tsx?|jsx?|mts?|cts?)$/;
const USE_CLIENT_DIRECTIVE = /^\s*["']use client["'];?\r?\n\r?\n?/;

export function collectRegistryDependencies(
  targets: string[],
  itemsByName: ReadonlyMap<string, RegistryItem>,
): string[] {
  const planned = new Set<string>();
  const ordered: string[] = [];

  const visit = (name: string): void => {
    if (planned.has(name)) {
      return;
    }
    const item = itemsByName.get(name);
    if (!item) {
      return;
    }
    planned.add(name);
    for (const dependency of [...(item.registryDependencies ?? [])].sort()) {
      visit(dependency);
    }
    ordered.push(name);
  };

  for (const target of targets) {
    visit(target);
  }
  return ordered;
}

function relativeDisplayPath(root: string, destination: string): string {
  return path.relative(root, destination).split(path.sep).join("/");
}

function extensionOf(alias: string): string {
  return path.extname(alias);
}

export function resolveUtilsDestination(
  root: string,
  utilsAlias: string,
  tsconfigPaths?: TsconfigPathMapping | null,
): string {
  let utilsDestination = resolveAliasWithinRoot(root, utilsAlias, "utils", tsconfigPaths);
  const utilsExtension = extensionOf(utilsAlias);
  if (utilsExtension === "") {
    utilsDestination = `${utilsDestination}.ts`;
    assertWithinRoot(root, utilsDestination, "utils");
  }
  return utilsDestination;
}

function transformSourceContent(options: {
  content: string;
  sourcePath: string;
  destPath: string;
  sourceToDest: ReadonlyMap<string, string>;
  root: string;
  rsc: boolean;
  tsconfigPaths: TsconfigPathMapping | null;
}): string {
  let result = rewriteRelativeImports({
    content: options.content,
    sourcePath: options.sourcePath,
    destPath: options.destPath,
    sourceToDest: options.sourceToDest,
    root: options.root,
    tsconfigPaths: options.tsconfigPaths,
  });
  if (!options.rsc) {
    result = result.replace(USE_CLIENT_DIRECTIVE, "");
  }
  return result;
}

/**
 * Build every destination and its rewritten content before touching the
 * filesystem. Unknown items, unsafe destinations, directory collisions, and
 * conflicts on explicitly requested items are detected before any write.
 * Existing transitive registry dependencies are skipped rather than failing
 * subsequent installs.
 */
export function buildInstallPlan(options: {
  registry: Registry;
  config: UsalytConfig;
  root: string;
  targets: string[];
  overwrite: boolean;
  tsconfigPaths?: TsconfigPathMapping | null;
}): InstallPlan {
  const { registry, config, root, targets, overwrite } = options;
  const tsconfigPaths =
    options.tsconfigPaths !== undefined ? options.tsconfigPaths : detectTsconfigPathMapping(root);
  const requestedSet = new Set(targets);
  const itemsByName = new Map(registry.items.map((item) => [item.name, item]));
  const unknown = targets.filter((target) => !itemsByName.has(target));
  if (unknown.length > 0) {
    throw new UnknownItemsError(unknown);
  }

  const plannedNames = collectRegistryDependencies(targets, itemsByName);
  const componentsDir = resolveAliasWithinRoot(
    root,
    config.aliases.components,
    "components",
    tsconfigPaths,
  );
  const blocksDir = config.aliases.blocks
    ? resolveAliasWithinRoot(root, config.aliases.blocks, "blocks", tsconfigPaths)
    : componentsDir;

  const utilsDestination = resolveUtilsDestination(root, config.aliases.utils, tsconfigPaths);

  const cssEntryRelative = (config.tailwind?.css || "src/styles/globals.css")
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "");
  const themeDestination = path.join(
    path.dirname(path.resolve(root, cssEntryRelative)),
    "usalyt-theme.css",
  );

  const sourceToDest = new Map<string, string>();
  const destinationOwner = new Map<string, { sourcePath: string; itemName: string }>();

  for (const name of plannedNames) {
    const item = itemsByName.get(name)!;
    if (!SAFE_ITEM_NAME.test(item.name)) {
      throw new UnsupportedItemError(
        `Registry item "${item.name}" has an unsafe name and cannot be installed.`,
      );
    }

    for (const file of item.files) {
      const baseName = path.posix.basename(file.path);
      if (!SAFE_FILE_BASENAME.test(baseName) || baseName === "." || baseName === "..") {
        throw new UnsupportedItemError(
          `Registry item "${item.name}" contains an unsafe file path: ${file.path}`,
        );
      }

      let destination: string;
      if (file.path.startsWith("lib/")) {
        if (item.name === "utils") {
          destination = utilsDestination;
        } else if (item.type === "registry:lib") {
          destination = path.join(path.dirname(utilsDestination), baseName);
        } else {
          throw new UnsupportedItemError(
            `Registry item "${item.name}" targets the shared lib directory, which is reserved for registry:lib items.`,
          );
        }
      } else if (file.path.startsWith("styles/")) {
        if (item.name === "theme" || baseName === "theme.css") {
          destination = themeDestination;
        } else if (item.type === "registry:style") {
          const styleFileName = baseName.startsWith("usalyt-") ? baseName : `usalyt-${baseName}`;
          destination = path.join(path.dirname(themeDestination), styleFileName);
        } else {
          throw new UnsupportedItemError(
            `Registry item "${item.name}" targets the styles directory, which is reserved for registry:style items.`,
          );
        }
      } else if (item.type === "registry:block") {
        destination = path.join(blocksDir, item.name, baseName);
      } else {
        destination = path.join(componentsDir, item.name, baseName);
      }

      assertWithinRoot(root, destination, `"${item.name}"`);

      const owner = destinationOwner.get(destination);
      if (owner !== undefined && owner.sourcePath !== file.path) {
        throw new UnsupportedItemError(
          `Registry files "${owner.sourcePath}" and "${file.path}" resolve to the same destination: ${destination}`,
        );
      }
      destinationOwner.set(destination, { sourcePath: file.path, itemName: item.name });
      sourceToDest.set(file.path, destination);
    }
  }

  const conflicts: string[] = [];
  const skippedDestinations = new Set<string>();

  for (const [destination, owner] of destinationOwner.entries()) {
    let entry;
    try {
      entry = lstatSync(destination);
    } catch {
      continue;
    }

    if (entry.isSymbolicLink()) {
      let realDestination: string;
      try {
        realDestination = realpathSync(destination);
      } catch {
        throw new UnsupportedItemError(
          `Cannot write "${destination}" because it is a symbolic link with a missing target.`,
        );
      }
      const realRoot = realpathSync(root);
      if (!isWithinRoot(realRoot, realDestination)) {
        throw new UnsafePathError(
          owner.sourcePath,
          destination,
          `The destination "${destination}" resolves outside the consumer root ${root} through a symbolic link.`,
        );
      }
      if (statSync(realDestination).isDirectory()) {
        throw new UnsupportedItemError(
          `Cannot write "${destination}" because it is a symbolic link to a directory.`,
        );
      }
    }

    if (entry.isDirectory()) {
      throw new UnsupportedItemError(
        `Cannot write "${destination}" because a directory already exists at that path.`,
      );
    }
    if (!overwrite) {
      if (requestedSet.has(owner.itemName)) {
        conflicts.push(relativeDisplayPath(root, destination));
      } else {
        skippedDestinations.add(destination);
      }
    }
  }

  const rsc = config.rsc !== false;
  const writes: PlannedWrite[] = [];
  const skipped: PlannedWrite[] = [];

  for (const name of plannedNames) {
    const item = itemsByName.get(name)!;
    for (const file of item.files) {
      const destination = sourceToDest.get(file.path)!;
      const content = REWRITE_EXTENSIONS.test(file.path)
        ? transformSourceContent({
            content: file.content,
            sourcePath: file.path,
            destPath: destination,
            sourceToDest,
            root,
            rsc,
            tsconfigPaths,
          })
        : file.content;
      const planned: PlannedWrite = {
        item: item.name,
        destination,
        relativeDestination: relativeDisplayPath(root, destination),
        content,
      };
      if (skippedDestinations.has(destination)) {
        skipped.push(planned);
      } else {
        writes.push(planned);
      }
    }
  }

  const dependencies = new Set<string>();
  const devDependencies = new Set<string>();
  const versionMap = new Map<string, string>();

  for (const name of plannedNames) {
    const item = itemsByName.get(name)!;
    for (const dependency of item.dependencies ?? []) {
      dependencies.add(dependency);
    }
    for (const devDependency of item.devDependencies ?? []) {
      devDependencies.add(devDependency);
    }
    if (item.dependencyVersions && typeof item.dependencyVersions === "object") {
      for (const [pkg, version] of Object.entries(item.dependencyVersions)) {
        if (typeof version === "string" && version.trim() !== "" && !versionMap.has(pkg)) {
          versionMap.set(pkg, version.trim());
        }
      }
    }
  }

  // Runtime dependencies take precedence over devDependencies.
  for (const dep of dependencies) {
    devDependencies.delete(dep);
  }

  const sortedDeps = [...dependencies].sort();
  const sortedDevDeps = [...devDependencies].sort();
  const dependencyVersions: Record<string, string> = {};
  for (const pkg of [...sortedDeps, ...sortedDevDeps].sort()) {
    const version = versionMap.get(pkg);
    if (version) {
      dependencyVersions[pkg] = version;
    }
  }

  return {
    writes,
    skipped,
    dependencies: sortedDeps,
    devDependencies: sortedDevDeps,
    dependencyVersions,
    conflicts: conflicts.sort(),
  };
}
