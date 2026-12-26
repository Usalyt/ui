import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { assertSafeWritableFile } from "./paths";

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export type FrameworkId = "next-app" | "next-pages" | "vite" | "astro" | "remix" | "unknown";

export interface FrameworkInfo {
  framework: FrameworkId;
  rsc: boolean;
  defaultCssEntry: string;
}

export interface TsconfigPathMapping {
  prefix: string;
  targetDir: string;
}

const CSS_CANDIDATES = [
  "src/index.css",
  "src/app/globals.css",
  "app/globals.css",
  "src/styles/globals.css",
  "src/styles/global.css",
  "styles/globals.css",
  "app/tailwind.css",
  "app/app.css",
  "src/globals.css",
];

const SAFE_VERSION_RANGE = /^[0-9A-Za-z.^~>=<|*+-]+$/;

function hasAnyFile(root: string, candidates: string[]): boolean {
  return candidates.some((candidate) => existsSync(path.join(root, candidate)));
}

function hasDirectory(root: string, relPath: string): boolean {
  const full = path.join(root, relPath);
  if (!existsSync(full)) return false;
  try {
    return statSync(full).isDirectory();
  } catch {
    return false;
  }
}

/** Detect the consumer's package manager from lockfiles (defaults to pnpm). */
export function detectPackageManager(root: string): PackageManager {
  if (existsSync(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (existsSync(path.join(root, "bun.lock")) || existsSync(path.join(root, "bun.lockb"))) {
    return "bun";
  }
  if (existsSync(path.join(root, "yarn.lock"))) return "yarn";
  if (existsSync(path.join(root, "package-lock.json"))) return "npm";
  return "pnpm";
}

/** Build the shell command to add npm dependencies with the detected package manager. */
export function formatInstallCommand(pm: PackageManager, dependencies: string[]): string {
  const args = formatInstallArgs(pm, dependencies);
  return `${pm} ${args.join(" ")}`;
}

export function formatInstallArgs(pm: PackageManager, dependencies: string[]): string[] {
  if (pm === "npm") {
    return ["install", ...dependencies];
  }
  return ["add", ...dependencies];
}

/** Build the shell command to add devDependencies with the detected package manager. */
export function formatDevInstallCommand(pm: PackageManager, devDependencies: string[]): string {
  const args = formatDevInstallArgs(pm, devDependencies);
  return `${pm} ${args.join(" ")}`;
}

export function formatDevInstallArgs(pm: PackageManager, devDependencies: string[]): string[] {
  if (pm === "npm") {
    return ["install", "--save-dev", ...devDependencies];
  }
  if (pm === "bun") {
    return ["add", "-d", ...devDependencies];
  }
  return ["add", "-D", ...devDependencies];
}

/** Format a package install spec honoring `dependencyVersions` when valid. */
export function formatVersionedSpec(pkg: string, versions?: Record<string, string>): string {
  const raw = versions && Object.hasOwn(versions, pkg) ? versions[pkg] : undefined;
  const range = typeof raw === "string" ? raw.trim() : "";
  if (!range || range.startsWith("-") || !SAFE_VERSION_RANGE.test(range)) {
    return pkg;
  }
  return `${pkg}@${range}`;
}

/** Format human-readable version hints for packages that declare recommended ranges. */
export function formatVersionHints(
  packages: string[],
  versions?: Record<string, string>,
): string[] {
  if (!versions) return [];
  const hints: string[] = [];
  for (const pkg of packages) {
    const spec = formatVersionedSpec(pkg, versions);
    if (spec !== pkg) {
      hints.push(spec);
    }
  }
  return hints;
}

/** Read dependency map (name -> version specifier) declared in package.json. */
export function readDeclaredDependencies(root: string): {
  exists: boolean;
  dependencies: Map<string, string>;
} {
  const pkgPath = path.join(root, "package.json");
  if (!existsSync(pkgPath)) {
    return { exists: false, dependencies: new Map() };
  }
  try {
    const parsed = JSON.parse(readFileSync(pkgPath, "utf8")) as Record<string, unknown>;
    const declared = new Map<string, string>();
    for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
      const group = parsed[field];
      if (group && typeof group === "object" && !Array.isArray(group)) {
        for (const [name, version] of Object.entries(group as Record<string, unknown>)) {
          if (!declared.has(name)) {
            declared.set(name, typeof version === "string" ? version : "");
          }
        }
      }
    }
    return { exists: true, dependencies: declared };
  } catch {
    return { exists: true, dependencies: new Map() };
  }
}

/** Read dependency names already declared in the consumer's package.json. */
export function readInstalledDependencies(root: string): Set<string> {
  return new Set(readDeclaredDependencies(root).dependencies.keys());
}

/**
 * Detect the consumer framework from package.json dependencies, config files,
 * and directory layout, and infer sensible defaults for `rsc` and CSS entry.
 */
export function detectFramework(root: string): FrameworkInfo {
  const deps = readInstalledDependencies(root);

  const isNext =
    deps.has("next") ||
    hasAnyFile(root, ["next.config.js", "next.config.mjs", "next.config.ts", "next.config.cjs"]);
  if (isNext) {
    if (hasDirectory(root, "src/app")) {
      return { framework: "next-app", rsc: true, defaultCssEntry: "src/app/globals.css" };
    }
    if (hasDirectory(root, "app")) {
      return { framework: "next-app", rsc: true, defaultCssEntry: "app/globals.css" };
    }
    if (hasDirectory(root, "src/pages")) {
      return { framework: "next-pages", rsc: false, defaultCssEntry: "src/styles/globals.css" };
    }
    if (hasDirectory(root, "pages")) {
      return { framework: "next-pages", rsc: false, defaultCssEntry: "styles/globals.css" };
    }
    return {
      framework: "next-app",
      rsc: true,
      defaultCssEntry: hasDirectory(root, "src") ? "src/app/globals.css" : "app/globals.css",
    };
  }

  const isAstro =
    deps.has("astro") ||
    hasAnyFile(root, [
      "astro.config.mjs",
      "astro.config.ts",
      "astro.config.js",
      "astro.config.cjs",
    ]);
  if (isAstro) {
    return { framework: "astro", rsc: false, defaultCssEntry: "src/styles/global.css" };
  }

  const isRemix =
    deps.has("@remix-run/react") ||
    deps.has("@remix-run/node") ||
    deps.has("@remix-run/cloudflare") ||
    deps.has("@remix-run/serve") ||
    deps.has("remix") ||
    hasAnyFile(root, ["remix.config.js", "remix.config.mjs", "remix.config.ts"]);
  if (isRemix) {
    return {
      framework: "remix",
      rsc: false,
      defaultCssEntry: hasDirectory(root, "app") ? "app/tailwind.css" : "src/styles/globals.css",
    };
  }

  const isVite =
    deps.has("vite") ||
    hasAnyFile(root, [
      "vite.config.ts",
      "vite.config.js",
      "vite.config.mjs",
      "vite.config.mts",
      "vite.config.cjs",
    ]);
  if (isVite) {
    return { framework: "vite", rsc: false, defaultCssEntry: "src/index.css" };
  }

  // Keep rsc: true when unknown for backward compatibility with minimal consumers.
  return { framework: "unknown", rsc: true, defaultCssEntry: "src/styles/globals.css" };
}

export function stripJsonCommentsAndTrailingCommas(raw: string): string {
  let noComments = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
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

  let out = "";
  inString = false;
  escaped = false;
  for (let i = 0; i < noComments.length; i += 1) {
    const ch = noComments[i];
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
      let j = i + 1;
      while (j < noComments.length && /\s/.test(noComments[j]!)) {
        j += 1;
      }
      if (noComments[j] === "}" || noComments[j] === "]") {
        continue;
      }
    }
    out += ch;
  }
  return out;
}

/**
 * Inspect `tsconfig.json` (and `tsconfig.app.json`) for a wildcard path alias
 * such as `"@/*": ["./src/*"]` or `"~/*": ["./src/*"]`.
 */
export function detectTsconfigPathMapping(root: string): TsconfigPathMapping | null {
  for (const filename of ["tsconfig.json", "tsconfig.app.json"]) {
    const filePath = path.join(root, filename);
    if (!existsSync(filePath)) continue;
    try {
      const parsed = JSON.parse(
        stripJsonCommentsAndTrailingCommas(readFileSync(filePath, "utf8")),
      ) as {
        compilerOptions?: {
          baseUrl?: string;
          paths?: Record<string, string[]>;
        };
      };
      const paths = parsed.compilerOptions?.paths;
      if (!paths || typeof paths !== "object") continue;

      const baseUrl = parsed.compilerOptions?.baseUrl ?? ".";
      for (const [pattern, targets] of Object.entries(paths)) {
        if (!pattern.endsWith("/*") || !Array.isArray(targets) || targets.length === 0) {
          continue;
        }
        const firstTarget = targets[0];
        if (typeof firstTarget !== "string" || !firstTarget.endsWith("/*")) {
          continue;
        }
        const prefix = pattern.slice(0, -1); // e.g. "@/"
        const rawTarget = firstTarget.slice(0, -2); // e.g. "./src" or "."
        const normalized = path.posix
          .normalize(path.posix.join(baseUrl.replace(/\\/g, "/"), rawTarget.replace(/\\/g, "/")))
          .replace(/^\.\/?/, "")
          .replace(/\/$/, "");
        return { prefix, targetDir: normalized };
      }
    } catch {
      continue;
    }
  }
  return null;
}

/** Detect an existing Tailwind CSS entry point, or return the framework default path. */
export function detectCssEntry(root: string, frameworkInfo?: FrameworkInfo): string {
  for (const candidate of CSS_CANDIDATES) {
    if (existsSync(path.join(root, candidate))) {
      return candidate;
    }
  }
  return frameworkInfo?.defaultCssEntry ?? "src/styles/globals.css";
}

export interface ThemeInjectionResult {
  themeFile: string;
  cssEntry: string;
  cssUpdated: boolean;
}

/**
 * Write `usalyt-theme.css` next to the configured Tailwind CSS entry and ensure
 * that entry imports it so copied components have working design tokens without
 * installing `@usalyt/ui`.
 */
export function injectThemeStylesheet(options: {
  root: string;
  cssEntryRelative: string;
  themeCss: string;
  overwriteTheme?: boolean;
}): ThemeInjectionResult {
  const { root, cssEntryRelative, themeCss, overwriteTheme = false } = options;
  const normalizedEntry = cssEntryRelative.replace(/\\/g, "/").replace(/^\.?\//, "");
  const cssEntryAbs = path.resolve(root, normalizedEntry);
  assertSafeWritableFile(root, cssEntryAbs, "tailwind.css");

  const themeFileAbs = path.join(path.dirname(cssEntryAbs), "usalyt-theme.css");
  assertSafeWritableFile(root, themeFileAbs, "theme stylesheet");

  mkdirSync(path.dirname(themeFileAbs), { recursive: true });
  if (overwriteTheme || !existsSync(themeFileAbs)) {
    writeFileSync(themeFileAbs, themeCss, "utf8");
  }

  const importStatement = '@import "./usalyt-theme.css";';
  let cssUpdated = false;

  if (existsSync(cssEntryAbs)) {
    const existing = readFileSync(cssEntryAbs, "utf8");
    if (!existing.includes("usalyt-theme.css")) {
      const tailwindImport = /^@import\s+["']tailwindcss["']\s*;\s*$/m;
      const updated = tailwindImport.test(existing)
        ? existing.replace(tailwindImport, (line) => `${line}\n${importStatement}`)
        : `${importStatement}\n${existing}`;
      writeFileSync(cssEntryAbs, updated, "utf8");
      cssUpdated = true;
    }
  } else {
    mkdirSync(path.dirname(cssEntryAbs), { recursive: true });
    writeFileSync(cssEntryAbs, `@import "tailwindcss";\n${importStatement}\n`, "utf8");
    cssUpdated = true;
  }

  return {
    themeFile: path.relative(root, themeFileAbs).split(path.sep).join("/"),
    cssEntry: path.relative(root, cssEntryAbs).split(path.sep).join("/"),
    cssUpdated,
  };
}
