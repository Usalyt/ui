import * as React from "react";
import {
  Check,
  Code2,
  Copy,
  Eye,
  FileCode2,
  Maximize2,
  Minimize2,
  Moon,
  Sparkles,
  Sun,
  Terminal,
} from "lucide-react";

import {
  DOCS_PRESET_EVENT,
  readStoredDocsThemePreset,
  type StoredDocsThemePreset,
} from "../lib/theme-preset-store";

export interface WorkbenchSourceFile {
  path: string;
  fileName: string;
  content: string;
}

export interface ComponentWorkbenchProps {
  title: string;
  slug?: string;
  category?: "Primitive" | "UI Block";
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: WorkbenchSourceFile[];
  previewClassName?: string;
  children?: React.ReactNode;
}

type WorkbenchTab = "preview" | "code" | "prompt";
type PromptStrategy = "cli" | "copy" | "mcp";

function buildAgentPrompt(
  strategy: PromptStrategy,
  meta: {
    title: string;
    slug: string;
    category: string;
    description: string;
    dependencies: string[];
    registryDependencies: string[];
    primaryFilePath: string;
  },
): string {
  const depsLine =
    meta.dependencies.length > 0
      ? `Required packages: ${meta.dependencies.join(", ")}.`
      : "No extra third-party runtime packages required beyond React and Tailwind CSS v4.";
  const internalLine =
    meta.registryDependencies.length > 0
      ? `Registry dependencies: ${meta.registryDependencies.join(", ")}.`
      : "No additional Usalyt registry dependencies.";

  if (strategy === "mcp") {
    return [
      `Use the @usalyt/mcp-server tools to add the "${meta.title}" (${meta.slug}) ${meta.category.toLowerCase()} to this project.`,
      ``,
      `Steps:`,
      `1. Call \`search_components({ query: "${meta.slug}" })\` and \`get_component({ name: "${meta.slug}", includeDependencies: true, cwd })\` via @usalyt/mcp-server to retrieve metadata, transitive registryDependencies, and alias-rewritten source.`,
      `2. Call \`get_design_tokens\` to inspect available Tailwind CSS v4 tokens (and \`generate_theme_css\` if applying or auditing a theme preset such as Graphite or Nothing).`,
      `3. Install "${meta.slug}" using: npx usalyt add ${meta.slug}`,
      `4. Wire an accessible, strongly typed usage example into the target view matching the project's spacing, polarity, and semantic tokens.`,
      ``,
      `Context: ${meta.description}`,
      depsLine,
      internalLine,
    ].join("\n");
  }

  if (strategy === "copy") {
    return [
      `Add the Usalyt "${meta.title}" ${meta.category.toLowerCase()} directly into my repository as owned source code.`,
      ``,
      `Requirements:`,
      `1. Ensure Tailwind CSS v4 tokens (packages/ui/styles/theme.css) and src/lib/utils.ts (cn helper) are configured.`,
      `2. Create ${meta.primaryFilePath} using the source from the Code tab of the "${meta.title}" docs page.`,
      `3. ${depsLine}`,
      `4. ${internalLine}`,
      `5. Keep all Base UI accessibility attributes, focus-visible rings, and semantic CSS variables intact without replacing tokens with hardcoded colors.`,
      ``,
      `Summary: ${meta.description}`,
    ].join("\n");
  }

  return [
    `Add the Usalyt "${meta.title}" (${meta.slug}) ${meta.category.toLowerCase()} to my project using @usalyt/cli.`,
    ``,
    `Run:`,
    `pnpm dlx @usalyt/cli add ${meta.slug}`,
    ``,
    `If usalyt.json is not present yet, initialize first with:`,
    `pnpm dlx @usalyt/cli init --yes`,
    ``,
    `After installing:`,
    `- Verify all peer imports and relative paths resolve cleanly.`,
    `- Render "${meta.title}" in the target screen using semantic tokens (bg-background, bg-card, border-border, text-foreground, text-primary).`,
    `- Keep keyboard navigation, ARIA attributes, and responsive layout intact.`,
    ``,
    `Component overview: ${meta.description}`,
    depsLine,
    internalLine,
  ].join("\n");
}

export function ComponentWorkbench({
  title,
  slug,
  category = "Primitive",
  description = "Accessible Base UI + Tailwind CSS v4 component.",
  dependencies = [],
  registryDependencies = [],
  files = [],
  previewClassName = "",
  children,
}: ComponentWorkbenchProps) {
  const [activeTab, setActiveTab] = React.useState<WorkbenchTab>("preview");
  const [selectedFileIndex, setSelectedFileIndex] = React.useState(0);
  const [promptStrategy, setPromptStrategy] = React.useState<PromptStrategy>("cli");
  const [previewSurface, setPreviewSurface] = React.useState<"inherit" | "dark" | "light">(
    "inherit",
  );
  const [codeExpanded, setCodeExpanded] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [storedPreset, setStoredPreset] = React.useState<StoredDocsThemePreset | null>(null);

  React.useEffect(() => {
    setStoredPreset(readStoredDocsThemePreset());
    const onPresetChange = () => setStoredPreset(readStoredDocsThemePreset());
    window.addEventListener(DOCS_PRESET_EVENT, onPresetChange);
    return () => window.removeEventListener(DOCS_PRESET_EVENT, onPresetChange);
  }, []);

  const hasSource = files.length > 0;
  const activeFile = files[selectedFileIndex] ?? files[0] ?? null;
  const resolvedSlug =
    slug ??
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const agentPrompt = React.useMemo(
    () =>
      buildAgentPrompt(promptStrategy, {
        title,
        slug: resolvedSlug,
        category,
        description,
        dependencies,
        registryDependencies,
        primaryFilePath: activeFile
          ? `src/components/ui/${activeFile.path}`
          : `src/components/ui/${resolvedSlug}.tsx`,
      }),
    [
      promptStrategy,
      title,
      resolvedSlug,
      category,
      description,
      dependencies,
      registryDependencies,
      activeFile,
    ],
  );

  const cliAddCommand = `pnpm dlx @usalyt/cli add ${resolvedSlug}`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts.
    }
  };

  const codeLines = React.useMemo(
    () => (activeFile ? activeFile.content.replace(/\n$/, "").split("\n") : []),
    [activeFile],
  );

  const surfaceAttrs = previewSurface === "inherit" ? {} : { "data-theme": previewSurface };

  const surfaceClass =
    previewSurface === "dark"
      ? "dark bg-background text-foreground"
      : previewSurface === "light"
        ? "bg-background text-foreground"
        : "bg-background text-foreground";

  const surfaceVarsStyle: React.CSSProperties | undefined =
    previewSurface === "dark"
      ? ((storedPreset?.darkVars ?? {
          "--color-background": "#0e0e10",
          "--color-foreground": "#f2f1ed",
        }) as React.CSSProperties)
      : previewSurface === "light"
        ? ((storedPreset?.lightVars ?? {
            "--color-background": "#f4f3ef",
            "--color-foreground": "#121213",
          }) as React.CSSProperties)
        : undefined;

  return (
    <section
      aria-label={`${title} component workbench`}
      data-component-preview
      className="not-content my-8 w-full overflow-hidden rounded-2xl border border-border bg-card shadow-(--shadow-md)"
    >
      {/* Workbench Title & Mode Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 sm:px-6 sm:py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <h3 className="m-0 truncate text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          <span className="hidden rounded-md border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground sm:inline-flex">
            {category}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Mode Switcher: Preview | Code | AI Prompt */}
          <div
            role="tablist"
            aria-label={`${title} view switcher`}
            className="inline-flex rounded-lg border border-border bg-secondary p-1 text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "preview"}
              onClick={() => setActiveTab("preview")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors duration-150 cursor-pointer ${
                activeTab === "preview"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Preview</span>
            </button>

            {hasSource && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "code"}
                onClick={() => setActiveTab("code")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors duration-150 cursor-pointer ${
                  activeTab === "code"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Code</span>
              </button>
            )}

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "prompt"}
              onClick={() => setActiveTab("prompt")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors duration-150 cursor-pointer ${
                activeTab === "prompt"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Prompt</span>
            </button>
          </div>

          {/* Quick Action per active tab */}
          {activeTab === "preview" && (
            <div
              role="group"
              aria-label="Preview canvas polarity"
              className="hidden items-center rounded-lg border border-border bg-secondary p-1 sm:inline-flex"
            >
              <button
                type="button"
                title="Preview on dark surface"
                aria-label="Preview on dark surface"
                aria-pressed={previewSurface === "dark"}
                onClick={() => setPreviewSurface((curr) => (curr === "dark" ? "inherit" : "dark"))}
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-150 cursor-pointer ${
                  previewSurface === "dark"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Preview on light surface"
                aria-label="Preview on light surface"
                aria-pressed={previewSurface === "light"}
                onClick={() =>
                  setPreviewSurface((curr) => (curr === "light" ? "inherit" : "light"))
                }
                className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors duration-150 cursor-pointer ${
                  previewSurface === "light"
                    ? "bg-card text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {activeTab === "code" && activeFile && (
            <button
              type="button"
              onClick={() => handleCopy("code", activeFile.content)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-accent active:scale-[0.98] cursor-pointer"
            >
              {copiedKey === "code" ? (
                <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === "code" ? "Copied code" : "Copy code"}</span>
            </button>
          )}

          {activeTab === "prompt" && (
            <button
              type="button"
              onClick={() => handleCopy("prompt", agentPrompt)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary-hover active:scale-[0.98] cursor-pointer"
            >
              {copiedKey === "prompt" ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === "prompt" ? "Prompt copied" : "Copy prompt"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Tab 1: Live Interactive Preview Stage (stays mounted to preserve island state) */}
      <div
        role="tabpanel"
        hidden={activeTab !== "preview"}
        {...surfaceAttrs}
        style={surfaceVarsStyle}
        className={`usalyt-preview-stage relative w-full transition-colors duration-200 ${surfaceClass}`}
      >
        <div
          className={`flex min-h-[220px] w-full items-center justify-center overflow-x-auto p-4 sm:min-h-[260px] sm:p-8 lg:p-12 ${previewClassName}`}
        >
          {children}
        </div>
      </div>

      {/* Tab 2: Selectable Component Source Code Viewer */}
      {hasSource && activeTab === "code" && activeFile && (
        <div role="tabpanel" className="flex flex-col bg-background">
          {/* File selector + dependency metadata strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/40 px-5 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {files.map((file, idx) => {
                const isSelected = idx === selectedFileIndex;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? "border-border bg-card font-medium text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <FileCode2 className="h-3.5 w-3.5 opacity-75" />
                    <span>{file.fileName}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono text-[11px] tabular-nums">{codeLines.length} lines</span>
              {codeLines.length > 26 && (
                <button
                  type="button"
                  onClick={() => setCodeExpanded((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-foreground transition-colors duration-150 hover:bg-accent cursor-pointer"
                >
                  {codeExpanded ? (
                    <>
                      <Minimize2 className="h-3 w-3" />
                      <span>Collapse</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="h-3 w-3" />
                      <span>Expand full file</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Code Body with Line Numbers & Clean Selection */}
          <div
            className={`relative overflow-auto font-mono text-[13px] leading-relaxed ${
              codeExpanded ? "max-h-[42rem]" : "max-h-[24rem]"
            }`}
          >
            <table className="w-full border-collapse">
              <tbody>
                {codeLines.map((line, index) => (
                  <tr key={index} className="hover:bg-secondary/35">
                    <td
                      aria-hidden="true"
                      className="w-12 select-none border-r border-border/50 px-3 py-0.5 text-right text-[11px] text-muted-foreground/60 tabular-nums align-top"
                    >
                      {index + 1}
                    </td>
                    <td className="px-4 py-0.5 whitespace-pre text-foreground align-top">
                      {line || " "}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dependencies & Quick CLI Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-5 py-3 text-xs sm:px-6">
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span className="font-medium text-foreground">Path:</span>
              <code className="rounded-xs border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-foreground">
                {activeFile.path}
              </code>
              {dependencies.length > 0 && (
                <>
                  <span className="text-border">·</span>
                  <span>Deps:</span>
                  {dependencies.map((dep) => (
                    <code
                      key={dep}
                      className="rounded-xs border border-border bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-foreground"
                    >
                      {dep}
                    </code>
                  ))}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleCopy("cli-quick", cliAddCommand)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 font-mono text-[11px] text-foreground transition-colors duration-150 hover:bg-accent cursor-pointer"
            >
              <Terminal className="h-3 w-3 text-muted-foreground" />
              <span>{copiedKey === "cli-quick" ? "Copied CLI command" : cliAddCommand}</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 3: AI Agent Prompt Panel (ready to paste into Cursor, Claude, Antigravity, Copilot) */}
      {activeTab === "prompt" && (
        <div role="tabpanel" className="flex flex-col gap-5 bg-background p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="text-sm font-semibold text-foreground">
                Paste into your coding agent
              </div>
              <p className="m-0 text-xs text-muted-foreground">
                Drop this prompt into Cursor, Claude Code, Antigravity, or Copilot to install and
                wire {title} with Usalyt tokens.
              </p>
            </div>

            {/* Strategy Segmented Switch */}
            <div
              role="group"
              aria-label="Agent prompt mode"
              className="inline-flex rounded-lg border border-border bg-secondary p-1 text-xs"
            >
              {(
                [
                  { id: "cli" as const, label: "CLI install" },
                  { id: "copy" as const, label: "Copy source" },
                  { id: "mcp" as const, label: "MCP server" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={promptStrategy === option.id}
                  onClick={() => setPromptStrategy(option.id)}
                  className={`rounded-md px-3 py-1 font-medium transition-colors duration-150 cursor-pointer ${
                    promptStrategy === option.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative rounded-xl border border-border bg-card p-5">
            <pre className="m-0 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-foreground select-all">
              {agentPrompt}
            </pre>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              Tip: Connect{" "}
              <code className="rounded-xs border border-border bg-secondary px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                @usalyt/mcp-server
              </code>{" "}
              so your agent reads live props directly.
            </span>
            <button
              type="button"
              onClick={() => handleCopy("prompt-footer", agentPrompt)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground transition-colors duration-150 hover:bg-accent active:scale-[0.98] cursor-pointer"
            >
              {copiedKey === "prompt-footer" ? (
                <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === "prompt-footer" ? "Copied to clipboard" : "Copy prompt"}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
