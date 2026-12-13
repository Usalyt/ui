import {
  ErrorCode,
  McpError,
  type CallToolResult,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { createProjectFileTransformer, inspectProject, ProjectPathError } from "./project.js";
import {
  buildEnrichedComponentPayload,
  filterRegistryItems,
  findFuzzyMatches,
  formatUnknownComponentMessage,
  mergeDependencyMetadata,
  resolveTransitiveDependencies,
  searchComponents,
  toCompactItem,
  type Registry,
  type RegistryFile,
} from "./registry.js";
import {
  auditContrast,
  DESIGN_TOKEN_CATEGORIES,
  generateThemeCssPayload,
  listThemePresetsPayload,
  parseDesignTokens,
  ThemeInputError,
  type DesignTokenCategory,
} from "./theme.js";

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  idempotentHint: true,
  destructiveHint: false,
  openWorldHint: false,
} as const;

export const TOOLS: Tool[] = [
  {
    name: "list_components",
    description:
      "List all UI components, blocks, utilities, and styles available in the Usalyt registry as compact metadata (without embedded file contents). Optionally filter by registry type or category.",
    inputSchema: {
      type: "object",
      properties: {
        type: {
          type: "string",
          description:
            'Optional registry item type filter (e.g. "registry:ui", "registry:block", "registry:lib", "registry:style", or shorthand "ui", "block", "lib", "style").',
        },
        category: {
          type: "string",
          description:
            'Optional category filter (e.g. "forms", "overlays", "navigation", "feedback", "actions", "data-display", "layout", "motion", "hardware", "blocks", "styles", "utilities").',
        },
      },
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "get_component_code",
    description:
      "Get the raw embedded source files array for a specific component (backward-compatible format).",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: 'Component name from the registry, e.g. "button" or "dialog".',
        },
      },
      required: ["name"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "search_components",
    description:
      "Search Usalyt components, blocks, and utilities with ranked keyword, dependency, and typo-tolerant matching. Returns compact metadata entries and CLI install commands.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: 'Search query (e.g. "dialog", "data table", "tanstack", or typo "buton").',
        },
        type: {
          type: "string",
          description: 'Optional registry item type filter (e.g. "ui", "block", "registry:ui").',
        },
        limit: {
          type: "number",
          description: "Maximum number of results to return (default 10, max 50).",
        },
      },
      required: ["query"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "get_component",
    description:
      "Get an enriched component payload with metadata, npm dependencies and versions, transitive registryDependencies (and their source files when includeDependencies is true), optional project-aware code rewrites for cwd's usalyt.json, and the exact CLI install command.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: 'Registry item name, e.g. "button", "action-bar", or "app-shell-layout".',
        },
        includeDependencies: {
          type: "boolean",
          description:
            "When true, also includes source files for all resolved transitive registryDependencies.",
        },
        cwd: {
          type: "string",
          description:
            'Optional consumer project directory containing usalyt.json. When provided, strips "use client" if rsc is false and safely rewrites relative imports to configured aliases.',
        },
      },
      required: ["name"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "get_components_batch",
    description:
      "Fetch multiple Usalyt components in a single call with deduplicated transitive registryDependencies, deduplicated npm dependencies, and one combined npx usalyt add command.",
    inputSchema: {
      type: "object",
      properties: {
        names: {
          type: "array",
          items: { type: "string" },
          description: 'Array of component or block names, e.g. ["button", "card", "dialog"].',
        },
        includeDependencies: {
          type: "boolean",
          description:
            "When true, includes deduplicated source files for transitive registryDependencies.",
        },
      },
      required: ["names"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "list_theme_presets",
    description:
      "List all curated Usalyt theme presets (graphite, nothing, linear, minimal-light, console-dense, editorial-stone) and every customizable theme axis.",
    inputSchema: {
      type: "object",
      properties: {},
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "generate_theme_css",
    description:
      "Generate a calibrated Usalyt theme CSS override block, normalized config, light/dark WCAG contrast audit, and exact npx usalyt theme apply command from a preset or axis overrides.",
    inputSchema: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          description:
            'Optional named preset ID (e.g. "graphite", "nothing", "linear") or Theme Studio query/URL.',
        },
        base: {
          type: "string",
          description:
            'Surface base palette ("graphite", "nothing", "linear", "zinc", "slate", "stone").',
        },
        accent: {
          type: "string",
          description:
            'Built-in accent ID ("signal-orange", "nothing-red", "lavender", "cobalt", "emerald", "amber", "crimson", "monochrome") or a 6-digit hex color such as "#2563eb".',
        },
        radius: {
          type: "string",
          description: 'Corner radius scale ("none", "sm", "md", "lg", "xl").',
        },
        density: {
          type: "string",
          description: 'Spacing density scale ("compact", "default", "comfortable").',
        },
        font: {
          type: "string",
          description: 'Primary sans font stack ("inter", "system", "geist", "jakarta").',
        },
        displayFont: {
          type: "string",
          description: 'Display font override ("inherit", "doto").',
        },
        borderStyle: {
          type: "string",
          description: 'Border and elevation treatment ("hairline", "crisp", "stark").',
        },
        surfacePattern: {
          type: "string",
          description: 'Surface background texture ("none", "dots", "hatch", "grid").',
        },
        motion: {
          type: "string",
          description: 'Motion curve and duration profile ("tactile", "crisp", "minimal", "none").',
        },
        defaultMode: {
          type: "string",
          description: 'Default theme polarity ("light" or "dark").',
        },
        semantic: {
          type: "object",
          description: "Optional 6-digit hex color overrides for semantic telemetry hues.",
          properties: {
            success: { type: "string" },
            warning: { type: "string" },
            danger: { type: "string" },
            info: { type: "string" },
          },
        },
      },
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "get_design_tokens",
    description:
      "Extract semantic CSS custom properties (--*) from the packaged Usalyt theme stylesheet so UI code uses semantic tokens rather than raw hex values.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: [...DESIGN_TOKEN_CATEGORIES],
          description:
            'Token category filter: "all" (default), "color", "type", "spacing", "radius", "motion", or "surface".',
        },
      },
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "audit_contrast",
    description:
      "Compute exact WCAG 2.1 contrast ratio and AA/AAA/UI component compliance thresholds between two hex colors.",
    inputSchema: {
      type: "object",
      properties: {
        foreground: {
          type: "string",
          description:
            'Foreground hex color (3-digit or 6-digit with leading "#", e.g. "#f2f1ed").',
        },
        background: {
          type: "string",
          description:
            'Background hex color (3-digit or 6-digit with leading "#", e.g. "#0e0e10").',
        },
      },
      required: ["foreground", "background"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
  {
    name: "inspect_project",
    description:
      "Safely inspect a consumer project directory (usalyt.json, package.json, and contained component aliases) to report active theme preset, aliases, rsc mode, installed Usalyt components, and missing peer dependencies.",
    inputSchema: {
      type: "object",
      properties: {
        cwd: {
          type: "string",
          description: "Absolute or relative path to an existing consumer project directory.",
        },
      },
      required: ["cwd"],
    },
    annotations: { ...READ_ONLY_ANNOTATIONS },
  },
];

function textResult(text: string): CallToolResult {
  return { content: [{ type: "text", text }] };
}

function jsonResult(data: unknown): CallToolResult {
  return textResult(JSON.stringify(data, null, 2));
}

function toolError(text: string): CallToolResult {
  return { content: [{ type: "text", text }], isError: true };
}

function getArgs(raw: Record<string, unknown> | undefined): Record<string, unknown> {
  return raw && typeof raw === "object" ? raw : {};
}

export async function handleCallTool(
  toolName: string,
  rawArgs: Record<string, unknown> | undefined,
  registry: Registry,
): Promise<CallToolResult> {
  const args = getArgs(rawArgs);

  switch (toolName) {
    case "list_components": {
      if (args.type !== undefined && typeof args.type !== "string") {
        return toolError(
          `Invalid "type" argument: expected a string such as "registry:ui" or "block".`,
        );
      }
      if (args.category !== undefined && typeof args.category !== "string") {
        return toolError(
          `Invalid "category" argument: expected a string such as "forms" or "overlays".`,
        );
      }
      const filtered = filterRegistryItems(registry.items, {
        type: typeof args.type === "string" && args.type.trim() !== "" ? args.type : undefined,
        category:
          typeof args.category === "string" && args.category.trim() !== ""
            ? args.category
            : undefined,
      });
      return jsonResult(filtered.map(toCompactItem));
    }

    case "get_component_code": {
      const componentName = args.name;
      if (typeof componentName !== "string" || componentName.trim() === "") {
        return toolError(
          `Invalid "name" argument: expected a non-empty component name such as "button". ` +
            `Call list_components to see the available component names.`,
        );
      }

      const item = registry.items.find((candidate) => candidate.name === componentName);
      if (!item) {
        return toolError(formatUnknownComponentMessage(registry, componentName));
      }

      return jsonResult(item.files);
    }

    case "search_components": {
      const query = args.query;
      if (typeof query !== "string" || query.trim() === "") {
        return toolError(`Invalid "query" argument: expected a non-empty search string.`);
      }
      if (args.type !== undefined && typeof args.type !== "string") {
        return toolError(`Invalid "type" argument: expected a string such as "ui" or "block".`);
      }
      if (
        args.limit !== undefined &&
        (typeof args.limit !== "number" || !Number.isFinite(args.limit) || args.limit < 1)
      ) {
        return toolError(`Invalid "limit" argument: expected a positive number.`);
      }

      const results = searchComponents(registry, {
        query,
        type: typeof args.type === "string" && args.type.trim() !== "" ? args.type : undefined,
        limit: typeof args.limit === "number" ? args.limit : undefined,
      });

      return jsonResult({
        query: query.trim(),
        count: results.length,
        results,
      });
    }

    case "get_component": {
      const componentName = args.name;
      if (typeof componentName !== "string" || componentName.trim() === "") {
        return toolError(
          `Invalid "name" argument: expected a non-empty component name such as "button". ` +
            `Call list_components to see the available component names.`,
        );
      }
      if (args.includeDependencies !== undefined && typeof args.includeDependencies !== "boolean") {
        return toolError(`Invalid "includeDependencies" argument: expected a boolean.`);
      }
      if (args.cwd !== undefined && typeof args.cwd !== "string") {
        return toolError(`Invalid "cwd" argument: expected a directory path string.`);
      }

      const item = registry.items.find((candidate) => candidate.name === componentName);
      if (!item) {
        return toolError(formatUnknownComponentMessage(registry, componentName));
      }

      let transformFiles: ((files: RegistryFile[]) => RegistryFile[]) | undefined;
      let transformWarnings: string[] | undefined;

      if (typeof args.cwd === "string") {
        try {
          const transformer = createProjectFileTransformer(args.cwd);
          transformFiles = transformer.transformFiles;
          transformWarnings = transformer.warnings;
        } catch (error) {
          if (error instanceof ProjectPathError) {
            return toolError(error.message);
          }
          throw error;
        }
      }

      const payload = buildEnrichedComponentPayload(registry, item, {
        includeDependencies: Boolean(args.includeDependencies),
        transformFiles,
        transformWarnings,
      });

      return jsonResult(payload);
    }

    case "get_components_batch": {
      if (!Array.isArray(args.names) || args.names.length === 0) {
        return toolError(
          `Invalid "names" argument: expected a non-empty array of component names such as ["button", "card"].`,
        );
      }
      if (args.includeDependencies !== undefined && typeof args.includeDependencies !== "boolean") {
        return toolError(`Invalid "includeDependencies" argument: expected a boolean.`);
      }

      const normalizedNames: string[] = [];
      for (const entry of args.names) {
        if (typeof entry !== "string" || entry.trim() === "") {
          return toolError(
            `Invalid entry in "names": every component name must be a non-empty string.`,
          );
        }
        normalizedNames.push(entry.trim());
      }

      const resolution = resolveTransitiveDependencies(registry, normalizedNames);
      if (resolution.missingNames.length > 0) {
        const details = resolution.missingNames.map((missing) => {
          const suggestions = findFuzzyMatches(registry, missing, 3);
          return suggestions.length > 0
            ? `"${missing}" (did you mean: ${suggestions.join(", ")}?)`
            : `"${missing}"`;
        });
        return toolError(
          `Unknown component(s): ${details.join("; ")}. Call list_components or search_components to see available names.`,
        );
      }

      const allItems = [...resolution.requestedItems, ...resolution.transitiveDependencyItems];
      const mergedDeps = mergeDependencyMetadata(allItems);
      const requestedNames = resolution.requestedItems.map((item) => item.name);

      const response: Record<string, unknown> = {
        requested: requestedNames,
        components: resolution.requestedItems.map((item) => ({
          ...toCompactItem(item),
          files: item.files,
        })),
        registryDependencies: resolution.transitiveDependencyItems.map((dep) => dep.name),
        dependencies: mergedDeps.dependencies,
        devDependencies: mergedDeps.devDependencies,
        dependencyVersions: mergedDeps.dependencyVersions,
        installCommand: `npx usalyt add ${requestedNames.join(" ")}`,
      };

      if (args.includeDependencies) {
        response.dependencyComponents = resolution.transitiveDependencyItems.map((dep) => ({
          ...toCompactItem(dep),
          files: dep.files,
        }));
      }

      return jsonResult(response);
    }

    case "list_theme_presets": {
      const payload = await listThemePresetsPayload();
      return jsonResult(payload);
    }

    case "generate_theme_css": {
      try {
        const payload = await generateThemeCssPayload(args);
        return jsonResult(payload);
      } catch (error) {
        if (error instanceof ThemeInputError) {
          return toolError(error.message);
        }
        throw error;
      }
    }

    case "get_design_tokens": {
      const rawCategory = args.category ?? "all";
      if (
        typeof rawCategory !== "string" ||
        !DESIGN_TOKEN_CATEGORIES.includes(rawCategory as DesignTokenCategory)
      ) {
        return toolError(
          `Invalid "category" value "${String(rawCategory)}". Allowed categories: ${DESIGN_TOKEN_CATEGORIES.join(", ")}.`,
        );
      }

      const themeItem = registry.items.find((item) => item.name === "theme");
      const themeCss = themeItem?.files[0]?.content;
      if (!themeCss) {
        return toolError(
          `The packaged registry does not contain a "theme" stylesheet item. Reinstall @usalyt/registry.`,
        );
      }

      return jsonResult(parseDesignTokens(themeCss, rawCategory as DesignTokenCategory));
    }

    case "audit_contrast": {
      try {
        const result = await auditContrast(args.foreground, args.background);
        return jsonResult(result);
      } catch (error) {
        if (error instanceof ThemeInputError) {
          return toolError(error.message);
        }
        throw error;
      }
    }

    case "inspect_project": {
      if (typeof args.cwd !== "string" || args.cwd.trim() === "") {
        return toolError(`Invalid "cwd" argument: expected a non-empty directory path.`);
      }
      try {
        const result = inspectProject(args.cwd, registry);
        return jsonResult(result);
      } catch (error) {
        if (error instanceof ProjectPathError) {
          return toolError(error.message);
        }
        throw error;
      }
    }

    default:
      throw new McpError(ErrorCode.MethodNotFound, `Tool not found: ${toolName}`);
  }
}
