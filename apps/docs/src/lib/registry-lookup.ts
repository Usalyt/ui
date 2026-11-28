import fs from "node:fs";
import path from "node:path";

export interface DocsRegistryFile {
  path: string;
  type: string;
  content: string;
}

export interface DocsRegistryEntry {
  name: string;
  type: string;
  title: string;
  description: string;
  dependencies: string[];
  registryDependencies: string[];
  files: DocsRegistryFile[];
}

interface RawRegistryPayload {
  items: DocsRegistryEntry[];
}

let cachedIndex: Map<string, DocsRegistryEntry> | null = null;

function loadRegistryIndex(): Map<string, DocsRegistryEntry> {
  if (cachedIndex) return cachedIndex;

  const candidates = [
    path.resolve(process.cwd(), "../../packages/registry/registry.json"),
    path.resolve(process.cwd(), "packages/registry/registry.json"),
  ];

  const registryPath = candidates.find((candidate) => fs.existsSync(candidate));
  const map = new Map<string, DocsRegistryEntry>();

  if (registryPath) {
    try {
      const parsed = JSON.parse(
        fs.readFileSync(registryPath, "utf-8")
      ) as RawRegistryPayload;
      for (const item of parsed.items ?? []) {
        map.set(item.name, item);
      }
    } catch {
      // Fall back to empty index if registry is unreadable.
    }
  }

  cachedIndex = map;
  return map;
}

/**
 * Resolves a component or block slug from an explicit `name` prop or the active
 * Astro docs URL pathname (e.g. `/components/alert/`, `/es/blocks/auth-form/`).
 */
export function resolveRegistryEntry(
  pathname: string,
  explicitName?: string
): DocsRegistryEntry | null {
  const index = loadRegistryIndex();

  if (explicitName) {
    const normalized = explicitName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const direct = index.get(normalized);
    if (direct) return direct;
  }

  const segments = pathname
    .split("/")
    .map((segment) => segment.trim().toLowerCase())
    .filter(Boolean);

  for (let i = segments.length - 1; i >= 0; i -= 1) {
    const hit = index.get(segments[i]);
    if (hit) return hit;
  }

  return null;
}
