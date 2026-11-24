import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { assertWithinRoot } from "./paths";

export type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

export interface TsconfigPathMapping {
  prefix: string;
  targetDir: string;
}

const CSS_CANDIDATES = [
  "src/index.css",
  "src/app/globals.css",
  "app/globals.css",
  "src/styles/globals.css",
  "src/globals.css",
];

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

/** Read dependency names already declared in the consumer's package.json. */
export function readInstalledDependencies(root: string): Set<string> {
  const pkgPath = path.join(root, "package.json");
  if (!existsSync(pkgPath)) {
    return new Set();
  }
  try {
    const parsed = JSON.parse(readFileSync(pkgPath, "utf8")) as Record<string, unknown>;
    const installed = new Set<string>();
    for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
      const group = parsed[field];
      if (group && typeof group === "object" && !Array.isArray(group)) {
        for (const name of Object.keys(group as Record<string, unknown>)) {
          installed.add(name);
        }
      }
    }
    return installed;
  } catch {
    return new Set();
  }
}

function stripJsonCommentsAndTrailingCommas(raw: string): string {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    const next = raw[i + 1];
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
    if (ch === "/" && next === "/") {
      while (i < raw.length && raw[i] !== "\n") i += 1;
      out += "\n";
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < raw.length && !(raw[i] === "*" && raw[i + 1] === "/")) i += 1;
      i += 1;
      continue;
    }
    out += ch;
  }
  return out.replace(/,\s*([}\]])/g, "$1");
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
        stripJsonCommentsAndTrailingCommas(readFileSync(filePath, "utf8"))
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

/** Detect an existing Tailwind CSS entry point, or return the default path. */
export function detectCssEntry(root: string): string {
  for (const candidate of CSS_CANDIDATES) {
    if (existsSync(path.join(root, candidate))) {
      return candidate;
    }
  }
  return "src/styles/globals.css";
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
  assertWithinRoot(root, cssEntryAbs, "tailwind.css");

  const themeFileAbs = path.join(path.dirname(cssEntryAbs), "usalyt-theme.css");
  assertWithinRoot(root, themeFileAbs, "theme stylesheet");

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
    writeFileSync(
      cssEntryAbs,
      `@import "tailwindcss";\n${importStatement}\n`,
      "utf8"
    );
    cssUpdated = true;
  }

  return {
    themeFile: path.relative(root, themeFileAbs).split(path.sep).join("/"),
    cssEntry: path.relative(root, cssEntryAbs).split(path.sep).join("/"),
    cssUpdated,
  };
}
