import {
  ErrorCode,
  McpError,
  type GetPromptResult,
  type Prompt,
} from "@modelcontextprotocol/sdk/types.js";

export const PROMPTS: Prompt[] = [
  {
    name: "build-screen",
    description:
      "Plan and build a complete, accessible UI screen composed from Usalyt primitives, blocks, and semantic design tokens.",
    arguments: [
      {
        name: "description",
        description: "What the screen does, primary user actions, and key data sections.",
        required: true,
      },
      {
        name: "preset",
        description:
          'Optional Usalyt theme preset ID (e.g. "graphite", "nothing", "linear", "minimal-light", "console-dense", "editorial-stone").',
        required: false,
      },
    ],
  },
  {
    name: "apply-brand-theme",
    description:
      "Generate and apply a WCAG-verified custom Usalyt brand theme stylesheet and CLI command.",
    arguments: [
      {
        name: "brandColor",
        description: 'Primary brand 6-digit hex color (e.g. "#2563eb") or built-in accent ID.',
        required: false,
      },
      {
        name: "aesthetic",
        description:
          'Target visual direction or preset (e.g. "graphite", "nothing", "linear", "minimal-light", "console-dense", "editorial-stone").',
        required: false,
      },
    ],
  },
  {
    name: "build-nothing-widget",
    description:
      "Design and implement a Nothing OS / Braun industrial hardware telemetry widget using Usalyt tokens and primitives.",
    arguments: [
      {
        name: "metric",
        description:
          'Telemetry metric or status to display (e.g. "API latency p95", "CPU load", "Battery").',
        required: true,
      },
      {
        name: "size",
        description: 'Optional widget footprint size (e.g. "sm", "md", "lg", "1x1", "2x1", "2x2").',
        required: false,
      },
    ],
  },
  {
    name: "migrate-to-usalyt",
    description:
      "Audit an existing React UI codebase and produce a step-by-step migration plan to Usalyt (Base UI + Tailwind CSS v4).",
    arguments: [
      {
        name: "framework",
        description:
          'Source UI library or app framework (e.g. "shadcn/radix", "mui", "chakra", "next", "vite", "astro").',
        required: false,
      },
    ],
  },
];

function requireArg(
  promptName: string,
  args: Record<string, string> | undefined,
  key: string,
): string {
  const value = args?.[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new McpError(
      ErrorCode.InvalidParams,
      `Prompt "${promptName}" requires a non-empty "${key}" argument.`,
    );
  }
  return value.trim();
}

function optionalArg(args: Record<string, string> | undefined, key: string): string | undefined {
  const value = args?.[key];
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

export function handleGetPrompt(
  name: string,
  args: Record<string, string> | undefined,
): GetPromptResult {
  switch (name) {
    case "build-screen": {
      const description = requireArg(name, args, "description");
      const preset = optionalArg(args, "preset");
      const presetStep = preset
        ? `Apply or preview the "${preset}" theme preset by calling \`generate_theme_css({ preset: "${preset}" })\` and note the returned \`npx usalyt theme apply\` command.`
        : `Honor the project's active Usalyt theme (or default Braun/Graphite dual-polarity tokens) without hardcoding raw hex colors.`;

      return {
        description: `Build an accessible Usalyt screen for: ${description}`,
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Build a complete, production-ready React screen using Usalyt UI components for the following requirement:`,
                ``,
                `Requirement: ${description}`,
                ...(preset ? [`Target theme preset: ${preset}`] : []),
                ``,
                `Follow this workflow using the Usalyt MCP server:`,
                `1. Read \`usalyt://guidelines/design-system\` to align with Braun/Graphite and Nothing OS composition rules, Base UI \`render\` prop semantics, and WCAG AA contrast floors.`,
                `2. If working inside an existing workspace, call \`inspect_project({ cwd })\` to detect \`usalyt.json\` aliases, \`rsc\` mode, installed components, and missing peer dependencies.`,
                `3. Call \`search_components\` or \`list_components\` to pick the right Usalyt primitives and blocks.`,
                `4. Call \`get_components_batch\` (or \`get_component\` with \`cwd\`) to inspect exact component APIs, props, and transitive dependencies in one round trip.`,
                `5. ${presetStep}`,
                `6. Compose the screen using semantic Tailwind v4 tokens only (\`bg-background\`, \`bg-card\`, \`text-foreground\`, \`text-muted-foreground\`, \`border-border\`, \`bg-primary\`), keyboard-accessible Base UI patterns, and responsive layout structure. Include the exact \`npx usalyt add ...\` command for any missing registry components.`,
              ].join("\n"),
            },
          },
        ],
      };
    }

    case "apply-brand-theme": {
      const brandColor = optionalArg(args, "brandColor");
      const aesthetic = optionalArg(args, "aesthetic");

      return {
        description: "Generate and apply a WCAG-verified Usalyt brand theme.",
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Design and apply a calibrated, WCAG-compliant Usalyt theme for this project.`,
                ...(brandColor ? [`Brand primary color / accent: ${brandColor}`] : []),
                ...(aesthetic ? [`Visual aesthetic / preset direction: ${aesthetic}`] : []),
                ``,
                `Follow these steps using the Usalyt MCP server:`,
                `1. Call \`list_theme_presets\` to review all curated presets (\`graphite\`, \`nothing\`, \`linear\`, \`minimal-light\`, \`console-dense\`, \`editorial-stone\`) and customization axes (\`base\`, \`accent\`, \`radius\`, \`density\`, \`font\`, \`displayFont\`, \`borderStyle\`, \`surfacePattern\`, \`motion\`, \`defaultMode\`).`,
                `2. If a custom hex color is provided, call \`audit_contrast\` against both light and dark surface backgrounds to confirm >= 4.5:1 AA contrast for normal text and >= 3:1 for UI controls.`,
                `3. Call \`generate_theme_css\` with the selected preset and axis overrides to generate the normalized \`config\`, standalone CSS override block, light/dark \`contrast\` audit, and exact \`npx usalyt theme apply ...\` CLI command.`,
                `4. Verify \`contrast.passesAA\` is \`true\` (adjusting accent brightness or polarity if needed), then present both the CSS override block and the CLI apply command.`,
              ].join("\n"),
            },
          },
        ],
      };
    }

    case "build-nothing-widget": {
      const metric = requireArg(name, args, "metric");
      const size = optionalArg(args, "size") ?? "md";

      return {
        description: `Build a Nothing OS / Braun hardware telemetry widget for "${metric}" (${size}).`,
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Design and implement a Nothing OS / Braun industrial hardware telemetry widget in React + Tailwind CSS v4.`,
                ``,
                `Metric: ${metric}`,
                `Size footprint: ${size}`,
                ``,
                `Follow these steps using the Usalyt MCP server:`,
                `1. Read \`usalyt://guidelines/design-system\` and call \`generate_theme_css({ preset: "nothing" })\` plus \`get_design_tokens({ category: "surface" })\` to use authentic OLED black (\`#000000\`) / crisp paper (\`#ffffff\`), stark 1px borders, Nothing Signal Red (\`--color-primary\`), dot-matrix display font (\`--font-display-dot\`), and crisp mechanical motion tokens.`,
                `2. Call \`search_components\` to discover relevant hardware, telemetry, and layout primitives (such as \`widget-frame\`, \`dot-matrix-display\`, \`segmented-meter\`, \`led-indicator\`, \`animated-number\`, \`chart\`, \`card\`, \`badge\`, \`progress\`).`,
                `3. Call \`get_components_batch\` to inspect the selected component APIs and combine their install command.`,
                `4. Implement the widget using semantic CSS tokens only, \`tabular-nums\` alignment for live telemetry values, crisp micro-labels, clear ARIA labels for assistive technology, and \`prefers-reduced-motion: reduce\` safety.`,
              ].join("\n"),
            },
          },
        ],
      };
    }

    case "migrate-to-usalyt": {
      const framework = optionalArg(args, "framework") ?? "existing React UI stack";

      return {
        description: `Create a migration plan from ${framework} to Usalyt.`,
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Audit the current project and create a concrete, incremental migration plan from ${framework} to Usalyt (Base UI v1.6 + Tailwind CSS v4).`,
                ``,
                `Follow these steps using the Usalyt MCP server:`,
                `1. Call \`inspect_project({ cwd })\` to inspect \`package.json\`, \`usalyt.json\`, detected package manager, \`rsc\` setting, installed Usalyt components, and missing peer dependencies.`,
                `2. Read \`usalyt://guidelines/design-system\` and \`usalyt://tokens/theme\` to map legacy design tokens and CSS variables onto Usalyt's Tailwind v4 \`@theme\` semantic token layer.`,
                `3. Call \`list_components\` and \`search_components\` to map every legacy component to its Usalyt primitive or block equivalent.`,
                `4. Highlight breaking API translations (e.g. replacing Radix \`asChild\` with Base UI's \`render\` prop, updating overlay animations to \`data-starting-style\` / \`data-ending-style\`, and removing raw hex values in favor of semantic tokens).`,
                `5. Provide batched \`npx usalyt init\`, \`npx usalyt add ...\`, and \`npx usalyt theme apply ...\` commands along with a phased verification checklist (including \`audit_contrast\` for custom brand colors).`,
              ].join("\n"),
            },
          },
        ],
      };
    }

    default:
      throw new McpError(
        ErrorCode.InvalidParams,
        `Unknown prompt "${name}". Available prompts: ${PROMPTS.map((prompt) => prompt.name).join(", ")}.`,
      );
  }
}
