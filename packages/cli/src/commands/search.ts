import { defineCommand } from "citty";
import pc from "picocolors";
import { printError } from "../lib/output";
import { loadRegistry, type Registry, type RegistryItem } from "../lib/registry";

const VALID_TYPES = ["registry:ui", "registry:block", "registry:lib", "registry:style"] as const;

interface ScoredSearchResult {
  item: RegistryItem;
  score: number;
}

function scoreItem(item: RegistryItem, normalizedQuery: string, tokens: string[]): number {
  const name = item.name.toLowerCase();
  const title = item.title.toLowerCase();
  const description = item.description.toLowerCase();
  const deps = (item.dependencies ?? []).map((dep) => dep.toLowerCase());
  const nameSegments = name.split("-");

  let score = 0;

  if (name === normalizedQuery) {
    score += 1000;
  } else if (name.startsWith(normalizedQuery)) {
    score += 500;
  } else if (name.includes(normalizedQuery)) {
    score += 300;
  }

  if (title === normalizedQuery) {
    score += 250;
  } else if (title.includes(normalizedQuery)) {
    score += 180;
  }

  if (description.includes(normalizedQuery)) {
    score += 90;
  }

  if (deps.some((dep) => dep === normalizedQuery || dep.includes(normalizedQuery))) {
    score += 80;
  }

  let matchedTokens = 0;
  for (const token of tokens) {
    let tokenScore = 0;
    if (nameSegments.includes(token)) {
      tokenScore += 120;
    } else if (name.includes(token)) {
      tokenScore += 80;
    }
    if (title.includes(token)) {
      tokenScore += 50;
    }
    if (deps.some((dep) => dep.includes(token))) {
      tokenScore += 40;
    }
    if (description.includes(token)) {
      tokenScore += 25;
    }
    if (tokenScore > 0) {
      matchedTokens += 1;
      score += tokenScore;
    }
  }

  if (matchedTokens === 0) {
    return 0;
  }

  if (matchedTokens === tokens.length && tokens.length > 1) {
    score += 200;
  }

  return score;
}

export const searchCommand = defineCommand({
  meta: {
    name: "search",
    description: "Search packaged Usalyt registry items by keyword or type",
  },
  args: {
    query: {
      type: "positional",
      description: "Search query matching name, title, description, or dependencies",
      required: false,
    },
    type: {
      type: "string",
      description: `Filter by registry type (${VALID_TYPES.join(", ")})`,
    },
    json: {
      type: "boolean",
      description: "Print machine-readable JSON search results",
    },
  },
  run({ args }) {
    const typeFilter = args.type?.trim();
    if (typeFilter && !(VALID_TYPES as readonly string[]).includes(typeFilter)) {
      printError(`Invalid --type "${typeFilter}". Choose one of: ${VALID_TYPES.join(", ")}.`);
      return;
    }

    let registry: Registry;
    try {
      ({ registry } = loadRegistry());
    } catch (error) {
      printError((error as Error).message);
      return;
    }

    const positionals = Array.isArray(args._)
      ? (args._ as unknown[]).map((value) => String(value).trim()).filter(Boolean)
      : [];
    const query = positionals.join(" ").trim();
    const normalizedQuery = query.toLowerCase();
    const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

    const candidates = typeFilter
      ? registry.items.filter((item) => item.type === typeFilter)
      : registry.items;

    let ranked: ScoredSearchResult[];
    if (tokens.length === 0) {
      ranked = [...candidates]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((item) => ({ item, score: 1 }));
    } else {
      ranked = candidates
        .map((item) => ({ item, score: scoreItem(item, normalizedQuery, tokens) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    }

    if (args.json) {
      const payload = {
        query,
        type: typeFilter ?? null,
        count: ranked.length,
        items: ranked.map(({ item, score }) => ({
          name: item.name,
          type: item.type,
          title: item.title,
          description: item.description,
          dependencies: item.dependencies ?? [],
          devDependencies: item.devDependencies ?? [],
          registryDependencies: item.registryDependencies ?? [],
          score,
        })),
      };
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
      return;
    }

    if (ranked.length === 0) {
      const qualifier = typeFilter ? ` (type: ${typeFilter})` : "";
      console.log(`No matching registry items found for "${query}"${qualifier}.`);
      return;
    }

    console.log(
      query
        ? `Found ${ranked.length} item(s) matching "${query}":`
        : `Found ${ranked.length} item(s):`,
    );
    for (const { item } of ranked) {
      const depsSuffix =
        item.dependencies && item.dependencies.length > 0
          ? pc.dim(` [deps: ${item.dependencies.join(", ")}]`)
          : "";
      console.log(`  ${pc.bold(item.name)} (${item.type}) - ${item.description}${depsSuffix}`);
    }
  },
});
