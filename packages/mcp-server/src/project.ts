import { existsSync, lstatSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import type { Registry, RegistryFile, RegistryItem } from "./registry.js";

const WINDOWS_ABSOLUTE_RE = /^[A-Za-z]:[\\/]/;
const IMPORT_RE = /(\bfrom\s*|\bimport\s*)(["'])([^"'\n]+)\2/g;
const USE_CLIENT_DIRECTIVE_RE = /^\s*["']use client["'];?\s*\n+/;
const CORE_PEER_DEPS = ["react", "react-dom", "tailwindcss"] as const;
const MAX_JSON_FILE_BYTES = 1_048_576; // 1 MiB
const MAX_SCAN_ENTRIES = 1024;
const MAX_SCAN_WARNINGS = 50;

export class ProjectPathError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProjectPathError";
  }
}

export interface UsalytProjectThemeConfig {
  preset?: string;
  base?: string;
  accent?: string;
  radius?: string;
  density?: string;
  font?: string;
  displayFont?: string;
  borderStyle?: string;
  surfacePattern?: string;
  motion?: string;
  defaultMode?: string;
}

export interface UsalytProjectConfig {
  style?: string;
  rsc: boolean;
  tsx: boolean;
  tailwind?: {
    config?: string;
    css?: string;
    baseColor?: string;
  };
  theme?: UsalytProjectThemeConfig;
  aliases: {
    components: string;
    blocks?: string;
    utils: string;
  };
}

export interface ProjectInspectionResult {
  cwd: string;
  hasUsalytConfig: boolean;
  hasPackageJson: boolean;
  packageManager: "pnpm" | "npm" | "yarn" | "bun";
  rsc: boolean;
  tsx: boolean;
  theme: UsalytProjectThemeConfig | null;
  aliases: {
    components: string;
    blocks?: string;
    utils: string;
  };
  installedComponents: string[];
  missingPeerDeps: string[];
  warnings: string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isWithinRoot(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/**
 * Resolves the nearest existing ancestor via `lstatSync` + `realpathSync` and
 * re-appends missing segments. Walking with `lstatSync` (instead of `existsSync`)
 * catches dangling symlinks at any ancestor segment as well as at the target.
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
        throw new ProjectPathError(
          `Path "${target}" traverses a dangling symlink at "${current}".`,
        );
      }
    }

    const base = realpathSync(current);
    return path.join(base, ...missing);
  }
  return path.join(current, ...missing);
}

export function validateProjectDirectory(cwd: unknown): { root: string; realRoot: string } {
  if (typeof cwd !== "string" || cwd.trim() === "") {
    throw new ProjectPathError(`Invalid "cwd" argument: expected a non-empty directory path.`);
  }
  if (cwd.includes("\0")) {
    throw new ProjectPathError(`Invalid "cwd" argument: path contains a null byte.`);
  }
  const root = path.resolve(cwd);
  if (!existsSync(root)) {
    throw new ProjectPathError(`Project directory does not exist: "${root}".`);
  }
  let stats;
  try {
    stats = statSync(root);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new ProjectPathError(`Cannot access project directory "${root}": ${reason}`);
  }
  if (!stats.isDirectory()) {
    throw new ProjectPathError(
      `Expected "cwd" to be a directory, but "${root}" is not a directory.`,
    );
  }
  return { root, realRoot: realpathSync(root) };
}

type SafeAliasResult =
  | { ok: true; resolvedPath: string; importAlias: string }
  | { ok: false; reason: string };

function normalizeImportAlias(raw: string): string {
  return raw.trim().replace(/\\/g, "/").replace(/\/+$/, "");
}

interface TsconfigPathMapping {
  prefix: string;
  targetDir: string;
}

function stripJsonCommentsAndTrailingCommas(raw: string): string {
  let noComments = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]!;
    const next = raw[i + 1];
    if (inString) {
      noComments += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      noComments += ch;
      continue;
    }
    if (ch === "/" && next === "/") {
      while (i < raw.length && raw[i] !== "\n") i += 1;
      noComments += "\n";
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < raw.length && !(raw[i] === "*" && raw[i + 1] === "/")) i += 1;
      i += 1;
      continue;
    }
    noComments += ch;
  }

  // String-aware trailing comma removal so ",}" or ",]" inside string literals stay intact.
  let out = "";
  inString = false;
  escaped = false;
  for (let i = 0; i < noComments.length; i += 1) {
    const ch = noComments[i]!;
    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }
    if (ch === ",") {
      let lookahead = i + 1;
      while (lookahead < noComments.length && /\s/.test(noComments[lookahead]!)) {
        lookahead += 1;
      }
      const nextToken = noComments[lookahead];
      if (nextToken === "}" || nextToken === "]") {
        continue;
      }
    }
    out += ch;
  }
  return out;
}

function detectContainedTsconfigMapping(
  root: string,
  realRoot: string,
): TsconfigPathMapping | null {
  for (const filename of ["tsconfig.json", "tsconfig.app.json"]) {
    const filePath = path.join(root, filename);
    if (!existsSync(filePath)) continue;
    let realFile: string;
    try {
      realFile = realpathSync(filePath);
    } catch {
      continue;
    }
    if (!isWithinRoot(realRoot, realFile)) continue;
    try {
      const st = statSync(realFile);
      if (!st.isFile() || st.size > MAX_JSON_FILE_BYTES) {
        continue;
      }
      const parsed = JSON.parse(
        stripJsonCommentsAndTrailingCommas(readFileSync(realFile, "utf8")),
      ) as {
        compilerOptions?: {
          baseUrl?: string;
          paths?: Record<string, string[]>;
        };
      };
      const pathsMap = parsed.compilerOptions?.paths;
      if (!pathsMap || typeof pathsMap !== "object") continue;

      const baseUrl = parsed.compilerOptions?.baseUrl ?? ".";
      for (const [pattern, targets] of Object.entries(pathsMap)) {
        if (!pattern.endsWith("/*") || !Array.isArray(targets) || targets.length === 0) {
          continue;
        }
        const firstTarget = targets[0];
        if (typeof firstTarget !== "string" || !firstTarget.endsWith("/*")) {
          continue;
        }
        const prefix = pattern.slice(0, -1);
        const rawTarget = firstTarget.slice(0, -2);
        const normalized = path.posix
          .normalize(path.posix.join(baseUrl.replace(/\\/g, "/"), rawTarget.replace(/\\/g, "/")))
          .replace(/^\.\/?/, "")
          .replace(/\/$/, "");
        if (normalized.startsWith("..")) continue;
        return { prefix, targetDir: normalized };
      }
    } catch {
      continue;
    }
  }
  return null;
}

function resolveAliasSafely(
  root: string,
  realRoot: string,
  alias: string,
  label: string,
  tsconfigPaths?: TsconfigPathMapping | null,
): SafeAliasResult {
  if (typeof alias !== "string" || alias.trim() === "") {
    return { ok: false, reason: `The "${label}" alias must be a non-empty string.` };
  }
  const original = alias.trim();
  if (original.includes("\0")) {
    return { ok: false, reason: `The "${label}" alias contains a null byte.` };
  }

  let relativePart = original;
  let matchedPrefix: string | null = null;
  if (tsconfigPaths && relativePart.startsWith(tsconfigPaths.prefix)) {
    matchedPrefix = tsconfigPaths.prefix;
    relativePart = relativePart.slice(tsconfigPaths.prefix.length);
  } else if (relativePart.startsWith("@/") || relativePart.startsWith("~/")) {
    matchedPrefix = relativePart.slice(0, 2);
    relativePart = relativePart.slice(2);
  }

  if (path.isAbsolute(relativePart) || WINDOWS_ABSOLUTE_RE.test(relativePart)) {
    return {
      ok: false,
      reason: `The "${label}" alias "${original}" is absolute and resolves outside "${root}".`,
    };
  }

  if (
    matchedPrefix &&
    tsconfigPaths &&
    matchedPrefix === tsconfigPaths.prefix &&
    tsconfigPaths.targetDir !== "" &&
    relativePart !== tsconfigPaths.targetDir &&
    !relativePart.startsWith(`${tsconfigPaths.targetDir}/`)
  ) {
    relativePart = path.posix.join(tsconfigPaths.targetDir, relativePart);
  }

  const candidate = path.resolve(root, relativePart || ".");
  if (!isWithinRoot(root, candidate)) {
    return {
      ok: false,
      reason: `The "${label}" alias "${original}" resolves outside the project root "${root}".`,
    };
  }

  let realCandidate: string;
  try {
    realCandidate = realpathAllowMissing(candidate);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      reason: `The "${label}" alias "${original}" could not be safely resolved: ${reason}`,
    };
  }

  if (!isWithinRoot(realRoot, realCandidate)) {
    return {
      ok: false,
      reason: `The "${label}" alias "${original}" resolves outside the project root via symlink.`,
    };
  }

  return {
    ok: true,
    resolvedPath: candidate,
    importAlias: normalizeImportAlias(original),
  };
}

function readContainedJson(
  root: string,
  realRoot: string,
  filename: string,
): {
  exists: boolean;
  data?: Record<string, unknown>;
  warning?: string;
} {
  const filePath = path.join(root, filename);
  if (!existsSync(filePath)) {
    return { exists: false };
  }

  let realFile: string;
  try {
    realFile = realpathSync(filePath);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { exists: true, warning: `Could not resolve "${filename}": ${reason}` };
  }

  if (!isWithinRoot(realRoot, realFile)) {
    return {
      exists: true,
      warning: `Skipped "${filename}" because it resolves outside the project root through a symbolic link.`,
    };
  }

  let st;
  try {
    st = statSync(realFile);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { exists: true, warning: `Could not stat "${filename}": ${reason}` };
  }
  if (!st.isFile()) {
    return { exists: true, warning: `Skipped "${filename}" because it is not a regular file.` };
  }
  if (st.size > MAX_JSON_FILE_BYTES) {
    return {
      exists: true,
      warning: `Skipped "${filename}" because its size (${st.size} bytes) exceeds the ${MAX_JSON_FILE_BYTES}-byte limit.`,
    };
  }

  try {
    const parsed: unknown = JSON.parse(readFileSync(realFile, "utf8"));
    if (!isRecord(parsed)) {
      return { exists: true, warning: `"${filename}" does not contain a JSON object.` };
    }
    return { exists: true, data: parsed };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return { exists: true, warning: `"${filename}" is not valid JSON: ${reason}` };
  }
}

function parseUsalytConfig(raw: Record<string, unknown>): {
  config: UsalytProjectConfig;
  warnings: string[];
} {
  const warnings: string[] = [];
  const rawAliases = isRecord(raw.aliases) ? raw.aliases : {};
  const components =
    typeof rawAliases.components === "string" && rawAliases.components.trim() !== ""
      ? rawAliases.components.trim()
      : "@/src/components/ui";
  const utils =
    typeof rawAliases.utils === "string" && rawAliases.utils.trim() !== ""
      ? rawAliases.utils.trim()
      : "@/src/lib/utils";
  const blocks =
    typeof rawAliases.blocks === "string" && rawAliases.blocks.trim() !== ""
      ? rawAliases.blocks.trim()
      : undefined;

  if (!isRecord(raw.aliases)) {
    warnings.push(`usalyt.json is missing an "aliases" object; falling back to default aliases.`);
  }

  let theme: UsalytProjectThemeConfig | undefined;
  if (isRecord(raw.theme)) {
    const parsedTheme: UsalytProjectThemeConfig = {};
    for (const key of [
      "preset",
      "base",
      "accent",
      "radius",
      "density",
      "font",
      "displayFont",
      "borderStyle",
      "surfacePattern",
      "motion",
      "defaultMode",
    ] as const) {
      if (typeof raw.theme[key] === "string" && raw.theme[key].trim() !== "") {
        parsedTheme[key] = raw.theme[key].trim();
      }
    }
    if (Object.keys(parsedTheme).length > 0) {
      theme = parsedTheme;
    }
  }

  const tailwind = isRecord(raw.tailwind)
    ? {
        ...(typeof raw.tailwind.config === "string" ? { config: raw.tailwind.config } : {}),
        ...(typeof raw.tailwind.css === "string" ? { css: raw.tailwind.css } : {}),
        ...(typeof raw.tailwind.baseColor === "string"
          ? { baseColor: raw.tailwind.baseColor }
          : {}),
      }
    : undefined;

  return {
    config: {
      ...(typeof raw.style === "string" ? { style: raw.style } : {}),
      rsc: typeof raw.rsc === "boolean" ? raw.rsc : true,
      tsx: typeof raw.tsx === "boolean" ? raw.tsx : true,
      ...(tailwind && Object.keys(tailwind).length > 0 ? { tailwind } : {}),
      ...(theme ? { theme } : {}),
      aliases: {
        components,
        ...(blocks ? { blocks } : {}),
        utils,
      },
    },
    warnings,
  };
}

function posixNormalize(value: string): string {
  return value
    .replace(/\\/g, "/")
    .split("/")
    .reduce<string[]>((segments, segment) => {
      if (segment === "" || segment === ".") return segments;
      if (segment === ".." && segments.length > 0 && segments[segments.length - 1] !== "..") {
        segments.pop();
        return segments;
      }
      segments.push(segment);
      return segments;
    }, [])
    .join("/");
}

function posixDirname(value: string): string {
  const index = value.lastIndexOf("/");
  return index === -1 ? "" : value.slice(0, index);
}

function stripTsExtension(value: string): string {
  return value.replace(/\.(tsx?|jsx?|mts?|cts?|mjs?|cjs?)$/, "");
}

function rewriteImportsWithAliases(
  file: RegistryFile,
  aliases: {
    components?: string;
    blocks?: string;
    utils?: string;
  },
): string {
  if (!/\.(tsx?|jsx?|mts?|cts?|mjs?|cjs?)$/.test(file.path)) {
    return file.content;
  }

  const fileDir = posixDirname(file.path);
  const cleanUtils = aliases.utils ? stripTsExtension(aliases.utils) : undefined;
  const cleanLibDir = cleanUtils ? posixDirname(cleanUtils) : undefined;

  return file.content.replace(
    IMPORT_RE,
    (match, prefix: string, quote: string, specifier: string) => {
      if (!specifier.startsWith("..")) {
        return match;
      }

      const resolved = posixNormalize(`${fileDir}/${specifier}`);

      if (resolved === "lib/utils" || resolved === "lib/utils.ts") {
        if (cleanUtils) {
          return `${prefix}${quote}${cleanUtils}${quote}`;
        }
        return match;
      }

      if (resolved.startsWith("lib/")) {
        if (cleanLibDir) {
          const rest = resolved.slice("lib/".length);
          return `${prefix}${quote}${cleanLibDir}/${rest}${quote}`;
        }
        return match;
      }

      if (resolved.startsWith("components/")) {
        if (aliases.components) {
          const rest = resolved.slice("components/".length);
          return `${prefix}${quote}${aliases.components}/${rest}${quote}`;
        }
        return match;
      }

      if (resolved.startsWith("blocks/")) {
        if (aliases.blocks) {
          const rest = resolved.slice("blocks/".length);
          return `${prefix}${quote}${aliases.blocks}/${rest}${quote}`;
        }
        return match;
      }

      return match;
    },
  );
}

export function createProjectFileTransformer(cwd: string): {
  transformFiles: (files: RegistryFile[]) => RegistryFile[];
  warnings: string[];
} {
  const { root, realRoot } = validateProjectDirectory(cwd);
  const warnings: string[] = [];

  const configResult = readContainedJson(root, realRoot, "usalyt.json");
  if (configResult.warning) {
    warnings.push(configResult.warning);
  }
  if (!configResult.exists || !configResult.data) {
    return {
      transformFiles: (files) => files,
      warnings,
    };
  }

  const parsed = parseUsalytConfig(configResult.data);
  warnings.push(...parsed.warnings);

  const tsconfigPaths = detectContainedTsconfigMapping(root, realRoot);

  const safeComponents = resolveAliasSafely(
    root,
    realRoot,
    parsed.config.aliases.components,
    "aliases.components",
    tsconfigPaths,
  );
  if (!safeComponents.ok) {
    warnings.push(safeComponents.reason);
  }

  const safeUtils = resolveAliasSafely(
    root,
    realRoot,
    parsed.config.aliases.utils,
    "aliases.utils",
    tsconfigPaths,
  );
  if (!safeUtils.ok) {
    warnings.push(safeUtils.reason);
  }

  let safeBlocksAlias: string | undefined;
  if (parsed.config.aliases.blocks) {
    const safeBlocks = resolveAliasSafely(
      root,
      realRoot,
      parsed.config.aliases.blocks,
      "aliases.blocks",
      tsconfigPaths,
    );
    if (safeBlocks.ok) {
      safeBlocksAlias = safeBlocks.importAlias;
    } else {
      warnings.push(safeBlocks.reason);
    }
  }

  const safeAliases = {
    ...(safeComponents.ok ? { components: safeComponents.importAlias } : {}),
    ...(safeUtils.ok ? { utils: safeUtils.importAlias } : {}),
    ...(safeBlocksAlias ? { blocks: safeBlocksAlias } : {}),
  };

  const stripUseClient = parsed.config.rsc === false;

  return {
    warnings,
    transformFiles: (files: RegistryFile[]) =>
      files.map((file) => {
        let content = file.content;
        if (stripUseClient && /\.(tsx?|jsx?|mts?|cts?|mjs?|cjs?)$/.test(file.path)) {
          content = content.replace(USE_CLIENT_DIRECTIVE_RE, "");
        }
        content = rewriteImportsWithAliases({ ...file, content }, safeAliases);
        return { ...file, content };
      }),
  };
}

function detectPackageManager(root: string): "pnpm" | "npm" | "yarn" | "bun" {
  if (existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(root, "bun.lock")) || existsSync(path.join(root, "bun.lockb"))) {
    return "bun";
  }
  if (existsSync(path.join(root, "yarn.lock"))) return "yarn";
  if (existsSync(path.join(root, "package-lock.json"))) return "npm";
  return "pnpm";
}

function scanContainedDirectoryForItems(options: {
  dirPath: string;
  realRoot: string;
  knownNames: ReadonlySet<string>;
  label: string;
  found: Set<string>;
  warnings: string[];
}): void {
  const { dirPath, realRoot, knownNames, label, found, warnings } = options;
  if (!existsSync(dirPath)) {
    return;
  }

  let realDir: string;
  try {
    realDir = realpathSync(dirPath);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    warnings.push(`Could not inspect ${label} directory: ${reason}`);
    return;
  }

  if (!isWithinRoot(realRoot, realDir)) {
    warnings.push(
      `Skipped scanning ${label} because it resolves outside the project root through a symbolic link.`,
    );
    return;
  }

  let stats;
  try {
    stats = statSync(realDir);
  } catch {
    return;
  }
  if (!stats.isDirectory()) {
    return;
  }

  const entries = readdirSync(realDir, { withFileTypes: true });
  const scanLimit = Math.min(entries.length, MAX_SCAN_ENTRIES);
  if (entries.length > MAX_SCAN_ENTRIES) {
    warnings.push(`Truncated ${label} scan at ${MAX_SCAN_ENTRIES} of ${entries.length} entries.`);
  }

  let scanWarnings = 0;
  let suppressedWarnings = false;
  const pushScanWarning = (message: string) => {
    if (scanWarnings < MAX_SCAN_WARNINGS) {
      warnings.push(message);
      scanWarnings += 1;
    } else if (!suppressedWarnings) {
      warnings.push(
        `Suppressed additional ${label} scan warnings after reaching the ${MAX_SCAN_WARNINGS}-warning limit.`,
      );
      suppressedWarnings = true;
    }
  };

  for (let i = 0; i < scanLimit; i += 1) {
    const entry = entries[i]!;
    const entryPath = path.join(realDir, entry.name);
    let realEntry: string;
    try {
      realEntry = realpathSync(entryPath);
    } catch {
      pushScanWarning(`Skipped unreadable or broken symbolic link "${entry.name}" in ${label}.`);
      continue;
    }

    if (!isWithinRoot(realRoot, realEntry)) {
      pushScanWarning(
        `Skipped "${entry.name}" in ${label} because it points outside the project root through a symbolic link.`,
      );
      continue;
    }

    let entryStats;
    try {
      entryStats = statSync(realEntry);
    } catch {
      continue;
    }

    if (entryStats.isDirectory()) {
      if (knownNames.has(entry.name)) {
        found.add(entry.name);
      }
    } else if (entryStats.isFile()) {
      const stripped = entry.name.replace(/\.(tsx?|jsx?)$/, "");
      if (stripped !== entry.name && knownNames.has(stripped)) {
        found.add(stripped);
      }
    }
  }
}

export function inspectProject(cwd: string, registry: Registry): ProjectInspectionResult {
  const { root, realRoot } = validateProjectDirectory(cwd);
  const warnings: string[] = [];

  const usalytRaw = readContainedJson(root, realRoot, "usalyt.json");
  if (usalytRaw.warning) {
    warnings.push(usalytRaw.warning);
  }

  const packageRaw = readContainedJson(root, realRoot, "package.json");
  if (packageRaw.warning) {
    warnings.push(packageRaw.warning);
  }

  const defaultAliases = {
    components: "@/src/components/ui",
    utils: "@/src/lib/utils",
  };

  let config: UsalytProjectConfig = {
    rsc: true,
    tsx: true,
    aliases: defaultAliases,
  };

  if (usalytRaw.exists && usalytRaw.data) {
    const parsed = parseUsalytConfig(usalytRaw.data);
    config = parsed.config;
    warnings.push(...parsed.warnings);
  }

  const registryByName = new Map<string, RegistryItem>(
    registry.items.map((item) => [item.name, item]),
  );
  const knownComponentNames = new Set(
    registry.items
      .filter((item) => item.type === "registry:ui" || item.type === "registry:block")
      .map((item) => item.name),
  );

  const installedSet = new Set<string>();
  const tsconfigPaths = detectContainedTsconfigMapping(root, realRoot);

  const safeComponents = resolveAliasSafely(
    root,
    realRoot,
    config.aliases.components,
    "aliases.components",
    tsconfigPaths,
  );
  if (safeComponents.ok) {
    scanContainedDirectoryForItems({
      dirPath: safeComponents.resolvedPath,
      realRoot,
      knownNames: knownComponentNames,
      label: "aliases.components",
      found: installedSet,
      warnings,
    });
  } else {
    warnings.push(safeComponents.reason);
  }

  if (config.aliases.blocks) {
    const safeBlocks = resolveAliasSafely(
      root,
      realRoot,
      config.aliases.blocks,
      "aliases.blocks",
      tsconfigPaths,
    );
    if (safeBlocks.ok) {
      scanContainedDirectoryForItems({
        dirPath: safeBlocks.resolvedPath,
        realRoot,
        knownNames: knownComponentNames,
        label: "aliases.blocks",
        found: installedSet,
        warnings,
      });
    } else {
      warnings.push(safeBlocks.reason);
    }
  }

  const safeUtils = resolveAliasSafely(
    root,
    realRoot,
    config.aliases.utils,
    "aliases.utils",
    tsconfigPaths,
  );
  if (safeUtils.ok) {
    const utilsCandidates = [
      safeUtils.resolvedPath,
      `${safeUtils.resolvedPath}.ts`,
      `${safeUtils.resolvedPath}.tsx`,
      `${safeUtils.resolvedPath}.js`,
      `${safeUtils.resolvedPath}.jsx`,
    ];
    for (const candidate of utilsCandidates) {
      if (!existsSync(candidate)) continue;
      try {
        const realCandidate = realpathSync(candidate);
        if (isWithinRoot(realRoot, realCandidate) && statSync(realCandidate).isFile()) {
          installedSet.add("utils");
          break;
        }
      } catch {
        continue;
      }
    }
  } else {
    warnings.push(safeUtils.reason);
  }

  const declaredPackages = new Set<string>();
  if (packageRaw.exists && packageRaw.data) {
    for (const field of ["dependencies", "devDependencies", "peerDependencies"] as const) {
      const group = packageRaw.data[field];
      if (isRecord(group)) {
        for (const pkgName of Object.keys(group)) {
          declaredPackages.add(pkgName);
        }
      }
    }
  }

  const requiredPackages = new Set<string>(CORE_PEER_DEPS);
  for (const name of installedSet) {
    const item = registryByName.get(name);
    if (!item) continue;
    if (Array.isArray(item.dependencies)) {
      for (const dep of item.dependencies) requiredPackages.add(dep);
    }
    if (Array.isArray(item.devDependencies)) {
      for (const dep of item.devDependencies) requiredPackages.add(dep);
    }
  }

  const installedComponents = [...installedSet].sort();
  const missingPeerDeps = [...requiredPackages].filter((pkg) => !declaredPackages.has(pkg)).sort();

  return {
    cwd: root,
    hasUsalytConfig: Boolean(usalytRaw.exists && usalytRaw.data),
    hasPackageJson: Boolean(packageRaw.exists && packageRaw.data),
    packageManager: detectPackageManager(root),
    rsc: config.rsc,
    tsx: config.tsx,
    theme: config.theme ?? null,
    aliases: config.aliases,
    installedComponents,
    missingPeerDeps,
    warnings,
  };
}
