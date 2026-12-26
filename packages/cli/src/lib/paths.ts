import { existsSync, lstatSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import type { TsconfigPathMapping } from "./project";

export class UnsafePathError extends Error {
  readonly destination: string;
  readonly alias: string;

  constructor(alias: string, destination: string, message: string) {
    super(message);
    this.name = "UnsafePathError";
    this.alias = alias;
    this.destination = destination;
  }
}

const WINDOWS_ABSOLUTE = /^[A-Za-z]:[\\/]/;

/** Strip the configured prefix (or `@/`/`~/`) and return the root-relative alias path. */
export function aliasToRelativePath(
  alias: string,
  label: string,
  tsconfigPaths?: TsconfigPathMapping | null,
): string {
  if (typeof alias !== "string" || alias.trim() === "") {
    throw new UnsafePathError(alias, "", `The ${label} alias must be a non-empty string.`);
  }

  const original = alias.trim();
  let value = original;
  let matchedPrefix: string | null = null;
  if (tsconfigPaths && value.startsWith(tsconfigPaths.prefix)) {
    matchedPrefix = tsconfigPaths.prefix;
    value = value.slice(tsconfigPaths.prefix.length);
  } else if (value.startsWith("@/") || value.startsWith("~/")) {
    matchedPrefix = value.slice(0, 2);
    value = value.slice(2);
  }

  if (value.includes("\0")) {
    throw new UnsafePathError(
      original,
      "",
      `The ${label} alias contains a null byte and cannot be used.`,
    );
  }
  if (path.isAbsolute(value) || WINDOWS_ABSOLUTE.test(value)) {
    throw new UnsafePathError(
      original,
      value,
      `The ${label} alias "${original}" is absolute. Aliases must resolve inside the consumer root.`,
    );
  }

  if (
    matchedPrefix &&
    tsconfigPaths &&
    matchedPrefix === tsconfigPaths.prefix &&
    tsconfigPaths.targetDir !== "" &&
    value !== tsconfigPaths.targetDir &&
    !value.startsWith(`${tsconfigPaths.targetDir}/`)
  ) {
    value = path.posix.join(tsconfigPaths.targetDir, value);
  }

  return value === "" ? "." : value;
}

export function isWithinRoot(root: string, destination: string): boolean {
  const relative = path.relative(root, destination);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/**
 * Resolve an existing ancestor through `realpath` and append the missing
 * segments, so a symlinked parent that points outside the root is detected
 * before any directory or file is created.
 */
function realpathAllowMissing(target: string): string {
  let current = target;
  const missing: string[] = [];
  while (true) {
    let stat;
    try {
      stat = lstatSync(current);
    } catch {
      const parent = path.dirname(current);
      if (parent === current) {
        break;
      }
      missing.unshift(path.basename(current));
      current = parent;
      continue;
    }

    if (stat.isSymbolicLink()) {
      try {
        const base = realpathSync(current);
        return path.join(base, ...missing);
      } catch {
        throw new UnsafePathError(
          current,
          target,
          `Path "${target}" traverses a dangling symbolic link at "${current}".`,
        );
      }
    }

    const base = realpathSync(current);
    return path.join(base, ...missing);
  }
  return path.join(current, ...missing);
}

export function assertWithinRoot(root: string, destination: string, label: string): void {
  if (!isWithinRoot(root, destination)) {
    throw new UnsafePathError(
      label,
      destination,
      `The ${label} destination "${destination}" resolves outside the consumer root ${root}.`,
    );
  }

  const realRoot = realpathSync(root);
  const realDestination = realpathAllowMissing(destination);
  if (!isWithinRoot(realRoot, realDestination)) {
    throw new UnsafePathError(
      label,
      destination,
      `The ${label} destination "${destination}" resolves outside the consumer root ${root} through a symbolic link.`,
    );
  }
}

/** Resolve a configured alias against the consumer root and enforce containment. */
export function resolveAliasWithinRoot(
  root: string,
  alias: string,
  label: string,
  tsconfigPaths?: TsconfigPathMapping | null,
): string {
  const relative = aliasToRelativePath(alias, label, tsconfigPaths);
  const destination = path.resolve(root, relative);
  assertWithinRoot(root, destination, label);
  return destination;
}

/**
 * Resolve a target working directory (`--cwd`) and verify it is an existing
 * directory. Defaults to `process.cwd()` when omitted.
 */
export function resolveCwd(cwdArg?: string): string {
  if (!cwdArg || cwdArg.trim() === "") {
    return process.cwd();
  }
  const resolved = path.resolve(process.cwd(), cwdArg);
  if (!existsSync(resolved)) {
    throw new Error(`Directory does not exist: ${resolved}`);
  }
  if (!statSync(resolved).isDirectory()) {
    throw new Error(`Path is not a directory: ${resolved}`);
  }
  return resolved;
}

/**
 * Verify that `destination` is contained inside `root`, does not traverse or
 * point through an escaping or dangling symbolic link, and is not a directory.
 */
export function assertSafeWritableFile(root: string, destination: string, label: string): void {
  assertWithinRoot(root, destination, label);

  let entry;
  try {
    entry = lstatSync(destination);
  } catch {
    return;
  }

  if (entry.isSymbolicLink()) {
    let realDestination: string;
    try {
      realDestination = realpathSync(destination);
    } catch {
      throw new UnsafePathError(
        label,
        destination,
        `Cannot write "${destination}" because it is a symbolic link with a missing target.`,
      );
    }
    const realRoot = realpathSync(root);
    if (!isWithinRoot(realRoot, realDestination)) {
      throw new UnsafePathError(
        label,
        destination,
        `The ${label} destination "${destination}" resolves outside the consumer root ${root} through a symbolic link.`,
      );
    }
    if (statSync(realDestination).isDirectory()) {
      throw new Error(
        `Cannot write "${destination}" because it is a symbolic link to a directory.`,
      );
    }
  }

  if (entry.isDirectory()) {
    throw new Error(
      `Cannot write "${destination}" because a directory already exists at that path.`,
    );
  }
}
