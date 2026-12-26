import {
  ErrorCode,
  McpError,
  type ReadResourceResult,
  type Resource,
  type ResourceTemplate,
} from "@modelcontextprotocol/sdk/types.js";
import {
  buildEnrichedComponentPayload,
  findFuzzyMatches,
  toCompactItem,
  type Registry,
} from "./registry.js";

export const STATIC_RESOURCES: Resource[] = [
  {
    uri: "usalyt://catalog",
    name: "Usalyt Component Catalog",
    description:
      "Compact metadata catalog of every Usalyt UI primitive, block, utility, and stylesheet (without embedded file contents).",
    mimeType: "application/json",
  },
  {
    uri: "usalyt://tokens/theme",
    name: "Usalyt Theme Tokens CSS",
    description:
      "Complete Tailwind CSS v4 @theme design tokens, dual-polarity surface ladders, and motion keyframes from styles/theme.css.",
    mimeType: "text/css",
  },
  {
    uri: "usalyt://guidelines/design-system",
    name: "Usalyt Design System Guidelines",
    description:
      "Braun/Graphite and Nothing OS composition rules, WCAG contrast floors, Base UI patterns, and semantic token discipline.",
    mimeType: "text/markdown",
  },
];

export const RESOURCE_TEMPLATES: ResourceTemplate[] = [
  {
    uriTemplate: "usalyt://components/{name}",
    name: "Usalyt Component",
    description:
      "Enriched registry item for a Usalyt UI component, utility, or stylesheet including metadata, dependencies, source files, and install command.",
    mimeType: "application/json",
  },
  {
    uriTemplate: "usalyt://blocks/{name}",
    name: "Usalyt Block",
    description:
      "Enriched registry item for a composed Usalyt UI block including metadata, dependencies, source files, and install command.",
    mimeType: "application/json",
  },
];

export const DESIGN_SYSTEM_GUIDELINES_MD = `# Usalyt Design System Guidelines

## 1. Aesthetic Foundations

Usalyt pairs **Braun / Graphite** industrial functionalism (default) with an opt-in **Nothing OS** hardware-telemetry aesthetic, engineered for rapid shadcn-style copy-paste composition.

- **Braun / Graphite (Default — \`graphite\`)**:
  - Dual-polarity surfaces: Anodized Chalk light (\`#f4f3ef\` canvas, \`#ffffff\` raised, \`#eae8e2\` inset) and Matte Graphite dark (\`#0e0e10\` canvas, \`#161618\` raised, \`#1e1e21\` inset).
  - Hairline-first elevation: crisp 1px structural borders (\`border-border\`) over heavy drop shadows.
  - Machined geometry: 6px base radius (\`--radius\`), tabular figures (\`tabular-nums\`) for telemetry and metrics, and Signal Orange (\`--color-primary\`) reserved strictly for primary actions and active states.
- **Nothing OS (Opt-in — \`nothing\`)**:
  - OLED pure black (\`#000000\`) dark mode and stark paper (\`#ffffff\`) light mode with Nothing Signal Red (\`#d71921\` / \`#ff3030\`) accents.
  - Stark 1px borders (\`borderStyle: "stark"\`), dot-matrix display typography (\`displayFont: "doto"\` / \`--font-display-dot\`), subtle dot-grid surface texture (\`surfacePattern: "dots"\`), and crisp mechanical motion (\`motion: "crisp"\`).

## 2. Semantic Tokens Rule (Never Hardcode Raw Hex)

- Never hardcode hex values or arbitrary pixel radii in component JSX/TSX.
- Always consume Tailwind v4 semantic utilities mapped from \`usalyt://tokens/theme\`:
  - Surfaces & borders: \`bg-background\`, \`bg-card\`, \`bg-popover\`, \`bg-muted\`, \`bg-secondary\`, \`border-border\`, \`border-input\`.
  - Ink hierarchy: \`text-foreground\`, \`text-muted-foreground\`, \`text-card-foreground\`, \`text-primary-foreground\`.
  - Brand & status: \`bg-primary\`, \`text-primary\`, \`bg-destructive\`, \`text-destructive-foreground\`, \`ring-ring\`.
  - Motion & radii: \`--ease-mechanical\`, \`--ease-snappy\`, \`--duration-instant\`, \`--duration-fast\`, \`--duration-normal\`, \`--radius-*\`.
- Call \`get_design_tokens\` to inspect exact token names and light/dark values before styling custom elements.

## 3. WCAG 2.1 Contrast Floors

- **Normal body text & interactive labels**: minimum **4.5:1** (WCAG AA).
- **Large text (>= 18pt / 14pt bold) & UI borders/controls**: minimum **3.0:1** (WCAG AA Large / UI Component).
- **High-priority telemetry & dense consoles**: target **7.0:1** (WCAG AAA) for primary ink on canvas.
- Validate custom brand hues and surfaces with \`audit_contrast\` or \`generate_theme_css\` before shipping.

## 4. Base UI Patterns (Not Radix UI)

- Usalyt primitives wrap \`@base-ui/react\` (v1.6+), **not** Radix UI.
- Use Base UI's \`render\` prop for polymorphic triggers/links instead of Radix's \`asChild\`.
- Animate overlays with interruptible Base UI attributes (\`data-starting-style\`, \`data-ending-style\`, \`data-open\`, \`data-closed\`) rather than unmount hacks.
- Preserve visible keyboard focus rings (\`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring\`) and honor \`prefers-reduced-motion: reduce\` (all built-in Usalyt motion tokens collapse cleanly under reduced motion).

## 5. Agent Workflow

1. Run \`inspect_project\` on the target workspace to detect \`usalyt.json\` aliases, \`rsc\` mode, active theme preset, installed components, and missing peer dependencies.
2. Discover components with \`search_components\` or \`list_components\` (compact metadata only).
3. Fetch multiple components in one round trip with \`get_components_batch\` or project-adapted code with \`get_component({ name, cwd, includeDependencies: true })\`.
4. Install copy-pasteable sources via \`npx usalyt add <components...>\` and apply themes via \`npx usalyt theme apply --preset <preset>\`.
`;

function decodeSegment(raw: string, uri: string): string {
  try {
    const decoded = decodeURIComponent(raw).trim();
    if (!decoded) {
      throw new McpError(ErrorCode.InvalidParams, `Empty resource name in URI "${uri}".`);
    }
    return decoded;
  } catch (error) {
    if (error instanceof McpError) throw error;
    throw new McpError(ErrorCode.InvalidParams, `Malformed URI encoding in "${uri}".`);
  }
}

export function handleReadResource(uri: string, registry: Registry): ReadResourceResult {
  if (uri === "usalyt://catalog") {
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(registry.items.map(toCompactItem), null, 2),
        },
      ],
    };
  }

  if (uri === "usalyt://tokens/theme") {
    const themeItem = registry.items.find((item) => item.name === "theme");
    const css = themeItem?.files[0]?.content;
    if (!css) {
      throw new McpError(
        ErrorCode.InternalError,
        `The packaged registry is missing the "theme" stylesheet item.`,
      );
    }
    return {
      contents: [
        {
          uri,
          mimeType: "text/css",
          text: css,
        },
      ],
    };
  }

  if (uri === "usalyt://guidelines/design-system") {
    return {
      contents: [
        {
          uri,
          mimeType: "text/markdown",
          text: DESIGN_SYSTEM_GUIDELINES_MD,
        },
      ],
    };
  }

  if (uri.startsWith("usalyt://components/")) {
    const name = decodeSegment(uri.slice("usalyt://components/".length), uri);
    const item = registry.items.find((candidate) => candidate.name === name);
    if (!item) {
      const suggestions = findFuzzyMatches(registry, name, 5);
      const hint = suggestions.length > 0 ? ` Did you mean: ${suggestions.join(", ")}?` : "";
      throw new McpError(
        ErrorCode.InvalidParams,
        `Component "${name}" was not found in the registry.${hint}`,
      );
    }
    if (item.type === "registry:block") {
      throw new McpError(
        ErrorCode.InvalidParams,
        `"${name}" is a block, not a component. Read "usalyt://blocks/${name}" instead.`,
      );
    }
    const payload = buildEnrichedComponentPayload(registry, item);
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(payload, null, 2),
        },
      ],
    };
  }

  if (uri.startsWith("usalyt://blocks/")) {
    const name = decodeSegment(uri.slice("usalyt://blocks/".length), uri);
    const item = registry.items.find(
      (candidate) => candidate.name === name && candidate.type === "registry:block",
    );
    if (!item) {
      const blocksOnly: Registry = {
        ...registry,
        items: registry.items.filter((candidate) => candidate.type === "registry:block"),
      };
      const suggestions = findFuzzyMatches(blocksOnly, name, 5);
      const hint = suggestions.length > 0 ? ` Did you mean: ${suggestions.join(", ")}?` : "";
      throw new McpError(
        ErrorCode.InvalidParams,
        `Block "${name}" was not found in the registry.${hint}`,
      );
    }
    const payload = buildEnrichedComponentPayload(registry, item);
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(payload, null, 2),
        },
      ],
    };
  }

  throw new McpError(
    ErrorCode.InvalidParams,
    `Unknown resource URI "${uri}". Available resources: usalyt://catalog, usalyt://tokens/theme, usalyt://guidelines/design-system, usalyt://components/{name}, usalyt://blocks/{name}.`,
  );
}
