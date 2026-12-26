import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REGISTRY_REQUEST = "@usalyt/registry/registry.json";

export interface RegistryFile {
  path: string;
  type: string;
  content: string;
}

export interface RegistryItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
  license?: string;
  category?: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  dependencyVersions?: Record<string, string>;
  files: RegistryFile[];
  [key: string]: unknown;
}

export interface Registry {
  name?: string;
  version?: string;
  items: RegistryItem[];
  [key: string]: unknown;
}

export interface CompactRegistryItem {
  name: string;
  type: string;
  title: string;
  description: string;
  license: string;
  dependencies: string[];
  devDependencies: string[];
  registryDependencies: string[];
  filePaths: string[];
}

export interface SearchResultItem extends CompactRegistryItem {
  installCommand: string;
}

export interface EnrichedComponentPayload {
  name: string;
  type: string;
  title: string;
  description: string;
  license: string;
  category: string;
  dependencies: string[];
  devDependencies: string[];
  dependencyVersions: Record<string, string>;
  registryDependencies: string[];
  resolvedRegistryDependencies: string[];
  installCommand: string;
  files: RegistryFile[];
  dependencyFiles?: Array<{
    name: string;
    type: string;
    files: RegistryFile[];
  }>;
  transformWarnings?: string[];
}

export class RegistryLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryLoadError";
  }
}

/**
 * Resolves the registry through the installed @usalyt/registry package so the
 * executable works from any working directory. The monorepo-relative lookup is
 * a development-only fallback for checkouts without linked workspace packages.
 */
function resolveRegistryPath(): string {
  const require = createRequire(import.meta.url);
  try {
    return require.resolve(REGISTRY_REQUEST);
  } catch (packageError) {
    const here = dirname(fileURLToPath(import.meta.url));
    const developmentFallback = resolve(here, "../../registry/registry.json");
    if (process.env.NODE_ENV !== "production" && existsSync(developmentFallback)) {
      return developmentFallback;
    }
    const reason = packageError instanceof Error ? packageError.message : String(packageError);
    throw new RegistryLoadError(
      `cannot load the packaged component registry. Expected "${REGISTRY_REQUEST}" to resolve ` +
        `from this installation. Reinstall @usalyt/mcp-server (which depends on @usalyt/registry) ` +
        `or install @usalyt/registry explicitly. Resolution error: ${reason}`,
    );
  }
}

function assertRegistryShape(value: unknown, source: string): Registry {
  if (typeof value !== "object" || value === null || !Array.isArray((value as Registry).items)) {
    throw new RegistryLoadError(
      `the packaged component registry at "${source}" is invalid: expected an object with an "items" array. ` +
        `Reinstall @usalyt/registry to restore the packaged registry.`,
    );
  }
  for (const item of (value as Registry).items) {
    if (
      typeof item !== "object" ||
      item === null ||
      typeof item.name !== "string" ||
      !Array.isArray(item.files)
    ) {
      throw new RegistryLoadError(
        `the packaged component registry at "${source}" is invalid: every item needs a string "name" ` +
          `and a "files" array. Reinstall @usalyt/registry to restore the packaged registry.`,
      );
    }
  }
  return value as Registry;
}

export function loadRegistry(): Registry {
  const registryPath = resolveRegistryPath();
  let raw: string;
  try {
    raw = readFileSync(registryPath, "utf8");
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new RegistryLoadError(
      `cannot read the packaged component registry at "${registryPath}": ${reason}. ` +
        `Reinstall @usalyt/registry to restore the packaged registry.`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new RegistryLoadError(
      `the packaged component registry at "${registryPath}" is not valid JSON: ${reason}. ` +
        `Reinstall @usalyt/registry to restore the packaged registry.`,
    );
  }

  return assertRegistryShape(parsed, registryPath);
}

const UI_CATEGORY_MAP: Record<string, string> = {
  // Forms & inputs
  autocomplete: "forms",
  checkbox: "forms",
  "checkbox-group": "forms",
  "color-picker": "forms",
  combobox: "forms",
  "date-picker": "forms",
  field: "forms",
  fieldset: "forms",
  "file-input": "forms",
  form: "forms",
  input: "forms",
  "input-group": "forms",
  "input-otp": "forms",
  label: "forms",
  "native-select": "forms",
  "number-field": "forms",
  "prompt-input": "forms",
  "radio-group": "forms",
  rating: "forms",
  select: "forms",
  slider: "forms",
  switch: "forms",
  "tag-input": "forms",
  textarea: "forms",

  // Overlays & popups
  "alert-dialog": "overlays",
  "context-menu": "overlays",
  dialog: "overlays",
  drawer: "overlays",
  "dropdown-menu": "overlays",
  "hover-card": "overlays",
  popover: "overlays",
  sheet: "overlays",
  tooltip: "overlays",

  // Navigation
  breadcrumb: "navigation",
  command: "navigation",
  dock: "navigation",
  menubar: "navigation",
  "navigation-menu": "navigation",
  pagination: "navigation",
  sidebar: "navigation",
  stepper: "navigation",
  tabs: "navigation",
  toolbar: "navigation",

  // Feedback & status
  alert: "feedback",
  empty: "feedback",
  meter: "feedback",
  progress: "feedback",
  skeleton: "feedback",
  sonner: "feedback",
  spinner: "feedback",
  toast: "feedback",

  // Actions
  "action-bar": "actions",
  button: "actions",
  "button-group": "actions",
  "copy-button": "actions",
  toggle: "actions",
  "toggle-group": "actions",

  // Data display
  "agent-trace": "data-display",
  avatar: "data-display",
  badge: "data-display",
  calendar: "data-display",
  card: "data-display",
  carousel: "data-display",
  chart: "data-display",
  "code-block": "data-display",
  "color-swatch": "data-display",
  "data-table": "data-display",
  item: "data-display",
  kbd: "data-display",
  table: "data-display",
  timeline: "data-display",
  "tree-view": "data-display",

  // Motion primitives
  "animated-number": "motion",
  "matrix-text": "motion",
  reveal: "motion",

  // Braun / Nothing hardware primitives
  "dot-matrix-display": "hardware",
  "led-indicator": "hardware",
  "rotary-dial": "hardware",
  "segmented-meter": "hardware",
  ticker: "hardware",
  "widget-frame": "hardware",

  // Layout & structure
  accordion: "layout",
  "aspect-ratio": "layout",
  collapsible: "layout",
  "direction-provider": "layout",
  resizable: "layout",
  "scroll-area": "layout",
  separator: "layout",
};

const CATEGORY_ALIASES: Record<string, string> = {
  action: "actions",
  block: "blocks",
  data: "data-display",
  form: "forms",
  lib: "utilities",
  overlay: "overlays",
  style: "styles",
  utility: "utilities",
};

const TYPE_ALIASES: Record<string, string> = {
  ui: "registry:ui",
  component: "registry:ui",
  components: "registry:ui",
  block: "registry:block",
  blocks: "registry:block",
  lib: "registry:lib",
  libs: "registry:lib",
  style: "registry:style",
  styles: "registry:style",
};

export function inferCategory(item: RegistryItem): string {
  if (typeof item.category === "string" && item.category.trim() !== "") {
    return item.category.trim().toLowerCase();
  }
  if (item.type === "registry:block") return "blocks";
  if (item.type === "registry:style") return "styles";
  if (item.type === "registry:lib") return "utilities";
  return Object.hasOwn(UI_CATEGORY_MAP, item.name) ? UI_CATEGORY_MAP[item.name]! : "ui";
}

export function normalizeTypeFilter(rawType: string): string {
  const lowered = rawType.trim().toLowerCase();
  return Object.hasOwn(TYPE_ALIASES, lowered) ? TYPE_ALIASES[lowered]! : lowered;
}

export function normalizeCategoryFilter(rawCategory: string): string {
  const lowered = rawCategory.trim().toLowerCase();
  return Object.hasOwn(CATEGORY_ALIASES, lowered) ? CATEGORY_ALIASES[lowered]! : lowered;
}

export function toCompactItem(item: RegistryItem): CompactRegistryItem {
  return {
    name: item.name,
    type: item.type,
    title: typeof item.title === "string" ? item.title : item.name,
    description: typeof item.description === "string" ? item.description : "",
    license: typeof item.license === "string" ? item.license : "MIT",
    dependencies: Array.isArray(item.dependencies) ? item.dependencies : [],
    devDependencies: Array.isArray(item.devDependencies) ? item.devDependencies : [],
    registryDependencies: Array.isArray(item.registryDependencies) ? item.registryDependencies : [],
    filePaths: item.files.map((file) => file.path),
  };
}

export function filterRegistryItems(
  items: RegistryItem[],
  filters: { type?: string; category?: string },
): RegistryItem[] {
  const normalizedType = filters.type ? normalizeTypeFilter(filters.type) : undefined;
  const normalizedCategory = filters.category
    ? normalizeCategoryFilter(filters.category)
    : undefined;

  return items.filter((item) => {
    if (normalizedType && item.type.toLowerCase() !== normalizedType) {
      return false;
    }
    if (normalizedCategory && inferCategory(item) !== normalizedCategory) {
      return false;
    }
    return true;
  });
}

function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1).fill(0);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    const chA = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j += 1) {
      const cost = chA === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j]! + 1, curr[j - 1]! + 1, prev[j - 1]! + cost);
    }
    [prev, curr] = [curr, prev];
  }

  return prev[b.length]!;
}

export function findFuzzyMatches(registry: Registry, query: string, limit = 5): string[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const scored: Array<{ name: string; score: number }> = [];

  for (const item of registry.items) {
    const candidate = item.name.toLowerCase();
    let score = 0;

    if (candidate === normalized) {
      score = 1000;
    } else if (candidate.startsWith(normalized)) {
      score = 700 - (candidate.length - normalized.length);
    } else if (candidate.includes(normalized) || normalized.includes(candidate)) {
      score = 500 - Math.abs(candidate.length - normalized.length);
    } else {
      const fullDist = levenshteinDistance(normalized, candidate);
      const maxAllowed = Math.max(2, Math.floor(Math.min(normalized.length, candidate.length) / 2));
      if (fullDist <= maxAllowed) {
        score = Math.max(score, 400 - fullDist * 75);
      }

      for (const part of candidate.split("-")) {
        const partDist = levenshteinDistance(normalized, part);
        if (partDist <= 2 && part.length >= 3) {
          score = Math.max(score, 320 - partDist * 75);
        }
      }
    }

    if (score > 0) {
      scored.push({ name: item.name, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scored.slice(0, limit).map((entry) => entry.name);
}

export function formatUnknownComponentMessage(registry: Registry, componentName: string): string {
  const suggestions = findFuzzyMatches(registry, componentName, 5);
  const suggestionSuffix =
    suggestions.length > 0 ? ` Did you mean: ${suggestions.join(", ")}?` : "";
  return (
    `Component "${componentName}" was not found.${suggestionSuffix} ` +
    `Call list_components or search_components to see the available component names.`
  );
}

export function searchComponents(
  registry: Registry,
  options: { query: string; type?: string; limit?: number },
): SearchResultItem[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const tokens = normalizedQuery.split(/[\s,/_-]+/).filter(Boolean);
  const maxResults = Math.min(50, Math.max(1, Math.floor(options.limit ?? 10)));
  const pool = options.type
    ? filterRegistryItems(registry.items, { type: options.type })
    : registry.items;

  const scored: Array<{ item: RegistryItem; score: number }> = [];

  for (const item of pool) {
    const name = item.name.toLowerCase();
    const title = (item.title ?? item.name).toLowerCase();
    const description = (item.description ?? "").toLowerCase();
    const deps = (item.dependencies ?? []).join(" ").toLowerCase();
    const category = inferCategory(item);
    const nameParts = name.split("-");

    let score = 0;

    if (name === normalizedQuery) {
      score += 1000;
    } else if (name.startsWith(normalizedQuery)) {
      score += 650;
    } else if (name.includes(normalizedQuery)) {
      score += 450;
    }

    if (title === normalizedQuery) {
      score += 400;
    } else if (title.includes(normalizedQuery)) {
      score += 260;
    }

    if (description.includes(normalizedQuery)) {
      score += 140;
    }

    if (deps.includes(normalizedQuery)) {
      score += 220;
    }

    if (category === normalizedQuery) {
      score += 180;
    }

    for (const token of tokens) {
      if (name === token) {
        score += 320;
      } else if (nameParts.includes(token)) {
        score += 240;
      } else if (name.includes(token)) {
        score += 170;
      } else if (title.includes(token)) {
        score += 130;
      } else if (deps.includes(token)) {
        score += 150;
      } else if (category.includes(token)) {
        score += 100;
      } else if (description.includes(token)) {
        score += 70;
      } else if (token.length >= 3) {
        // Typo-tolerant fallback against the component name and its hyphenated segments.
        const nameDist = levenshteinDistance(token, name);
        const maxDist = token.length <= 4 ? 1 : 2;
        if (nameDist <= maxDist) {
          score += 240 - nameDist * 70;
        } else {
          let bestPartDist = Number.POSITIVE_INFINITY;
          for (const part of nameParts) {
            if (part.length < 3) continue;
            const dist = levenshteinDistance(token, part);
            if (dist < bestPartDist) bestPartDist = dist;
          }
          if (bestPartDist <= maxDist) {
            score += 200 - bestPartDist * 70;
          }
        }
      }
    }

    if (score > 0) {
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));

  return scored.slice(0, maxResults).map(({ item }) => ({
    ...toCompactItem(item),
    installCommand: `npx usalyt add ${item.name}`,
  }));
}

export interface TransitiveResolution {
  requestedItems: RegistryItem[];
  transitiveDependencyItems: RegistryItem[];
  missingNames: string[];
}

export function resolveTransitiveDependencies(
  registry: Registry,
  rootNames: string[],
): TransitiveResolution {
  const byName = new Map<string, RegistryItem>(registry.items.map((item) => [item.name, item]));

  const uniqueRoots: string[] = [];
  const rootSet = new Set<string>();
  for (const name of rootNames) {
    if (!rootSet.has(name)) {
      rootSet.add(name);
      uniqueRoots.push(name);
    }
  }

  const missingNames: string[] = [];
  const requestedItems: RegistryItem[] = [];
  for (const name of uniqueRoots) {
    const item = byName.get(name);
    if (!item) {
      missingNames.push(name);
    } else {
      requestedItems.push(item);
    }
  }

  if (missingNames.length > 0) {
    return { requestedItems, transitiveDependencyItems: [], missingNames };
  }

  const visited = new Set<string>(rootSet);
  const queue: RegistryItem[] = [...requestedItems];
  const dependencyItems: RegistryItem[] = [];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const deps = Array.isArray(current.registryDependencies) ? current.registryDependencies : [];
    for (const depName of deps) {
      if (visited.has(depName)) {
        continue;
      }
      visited.add(depName);
      const depItem = byName.get(depName);
      if (depItem) {
        dependencyItems.push(depItem);
        queue.push(depItem);
      }
    }
  }

  dependencyItems.sort((a, b) => a.name.localeCompare(b.name));

  return {
    requestedItems,
    transitiveDependencyItems: dependencyItems,
    missingNames: [],
  };
}

export function mergeDependencyMetadata(items: RegistryItem[]): {
  dependencies: string[];
  devDependencies: string[];
  dependencyVersions: Record<string, string>;
} {
  const depSet = new Set<string>();
  const devDepSet = new Set<string>();
  const versions: Record<string, string> = {};

  for (const item of items) {
    if (Array.isArray(item.dependencies)) {
      for (const dep of item.dependencies) depSet.add(dep);
    }
    if (Array.isArray(item.devDependencies)) {
      for (const devDep of item.devDependencies) devDepSet.add(devDep);
    }
    if (item.dependencyVersions && typeof item.dependencyVersions === "object") {
      for (const [pkg, version] of Object.entries(item.dependencyVersions)) {
        if (typeof version === "string" && !Object.hasOwn(versions, pkg)) {
          versions[pkg] = version;
        }
      }
    }
  }

  for (const dep of depSet) {
    devDepSet.delete(dep);
  }

  return {
    dependencies: [...depSet].sort(),
    devDependencies: [...devDepSet].sort(),
    dependencyVersions: Object.fromEntries(
      Object.entries(versions).sort(([a], [b]) => a.localeCompare(b)),
    ),
  };
}

export function buildEnrichedComponentPayload(
  registry: Registry,
  item: RegistryItem,
  options: {
    includeDependencies?: boolean;
    transformFiles?: (files: RegistryFile[]) => RegistryFile[];
    transformWarnings?: string[];
  } = {},
): EnrichedComponentPayload {
  const { transitiveDependencyItems } = resolveTransitiveDependencies(registry, [item.name]);
  const transform = options.transformFiles ?? ((files: RegistryFile[]) => files);

  const payload: EnrichedComponentPayload = {
    name: item.name,
    type: item.type,
    title: typeof item.title === "string" ? item.title : item.name,
    description: typeof item.description === "string" ? item.description : "",
    license: typeof item.license === "string" ? item.license : "MIT",
    category: inferCategory(item),
    dependencies: Array.isArray(item.dependencies) ? item.dependencies : [],
    devDependencies: Array.isArray(item.devDependencies) ? item.devDependencies : [],
    dependencyVersions:
      item.dependencyVersions && typeof item.dependencyVersions === "object"
        ? { ...item.dependencyVersions }
        : {},
    registryDependencies: Array.isArray(item.registryDependencies) ? item.registryDependencies : [],
    resolvedRegistryDependencies: transitiveDependencyItems.map((dep) => dep.name),
    installCommand: `npx usalyt add ${item.name}`,
    files: transform(item.files),
  };

  if (options.includeDependencies) {
    payload.dependencyFiles = transitiveDependencyItems.map((dep) => ({
      name: dep.name,
      type: dep.type,
      files: transform(dep.files),
    }));
  }

  if (options.transformWarnings && options.transformWarnings.length > 0) {
    payload.transformWarnings = options.transformWarnings;
  }

  return payload;
}
