import * as React from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { Button } from "@usalyt/ui";
import {
  buildScopedThemeVars,
  encodeThemePreset,
  NAMED_THEME_PRESETS,
  THEME_ACCENTS,
  type ThemeAccentId,
} from "../../../../packages/registry/src/theme-presets";
import { LiveWorkspaceShowcase } from "./LiveWorkspaceShowcase";
import { PaletteSpecSheet } from "./PaletteSpecSheet";

/**
 * Architectural landing showcase for Usalyt documentation:
 * Monumental full-width typography -> interactive framed live workspace
 * (Visitly reference) with instant preset switching -> Bauhaus circular color
 * palette sheet (Image 3 reference) -> clean hairline-divided architecture spec.
 */
export function LandingShowcase() {
  const [presetIndex, setPresetIndex] = React.useState(0);
  const [copiedCli, setCopiedCli] = React.useState(false);

  const activePreset = NAMED_THEME_PRESETS[presetIndex] ?? NAMED_THEME_PRESETS[0];
  const activeConfig = activePreset.config;
  const previewMode = activeConfig.defaultMode;
  const scopedVars = React.useMemo(
    () => buildScopedThemeVars(activeConfig, previewMode),
    [activeConfig, previewMode]
  );

  const cliCommand = `pnpm dlx @usalyt/cli init --yes --preset "${encodeThemePreset(activeConfig)}"`;

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliCommand);
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      // Clipboard unavailable.
    }
  };

  return (
    <div className="usalyt-landing not-content flex w-full flex-col gap-20 pb-28">
      {/* Monumental Architectural Hero — full editorial width, generous vertical rhythm */}
      <section className="mx-auto flex max-w-4xl flex-col items-center gap-6 pt-14 text-center sm:pt-20">
        <h1 className="m-0 text-4xl font-semibold leading-[1.02] tracking-[-0.035em] text-foreground text-balance sm:text-6xl lg:text-7xl">
          Crafted React primitives you actually own.
        </h1>
        <p className="mx-auto m-0 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Accessible Base UI components and Tailwind v4 design tokens. Tune surfaces, density, and palette live, then copy into your repository.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <a
            href="/themes/"
            className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground no-underline transition-colors duration-150 hover:bg-primary-hover"
          >
            <span>Open Theme Studio</span>
            <ArrowRight className="h-4 w-4" />
          </a>
          <a
            href="/getting-started/installation/"
            className="inline-flex h-11 items-center rounded-md border border-border bg-card px-6 text-sm font-medium text-foreground no-underline transition-colors duration-150 hover:bg-accent"
          >
            Read installation guide
          </a>
        </div>
      </section>

      {/* Interactive Framed Workspace Stage + Instant Theme Switcher */}
      <section aria-label="Interactive component showcase" className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {NAMED_THEME_PRESETS.map((preset, index) => {
              const isSelected = index === presetIndex;
              const rawDotColor =
                preset.config.accent in THEME_ACCENTS
                  ? THEME_ACCENTS[preset.config.accent as ThemeAccentId][
                      preset.config.defaultMode
                    ].primary
                  : preset.config.accent;
              const dotColor =
                preset.config.accent === "monochrome" && preset.config.defaultMode === "light"
                  ? isSelected
                    ? "#111113"
                    : "#f4f4f5"
                  : rawDotColor;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setPresetIndex(index)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:border-hairline-strong hover:text-foreground"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-foreground/25"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>

          <a
            href={`/themes/?preset=${encodeURIComponent(activePreset.id)}`}
            className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
          >
            Customize this preset in Studio →
          </a>
        </div>

        <LiveWorkspaceShowcase
          scopedVars={scopedVars}
          previewMode={previewMode}
          compact
        />
      </section>

      {/* Live Generated Palette & Spec Sheet right below the showcase */}
      <PaletteSpecSheet config={activeConfig} previewMode={previewMode} />

      {/* Below-the-Fold Editorial Architecture Grid (hairlines only, zero icon-card slop) */}
      <section className="grid grid-cols-1 gap-14 pt-4 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <h2 className="m-0 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Zero lock-in, one CSS source of truth.
          </h2>
          <p className="m-0 text-sm leading-relaxed text-muted-foreground">
            Install primitives as an npm package or pull clean source files into your own tree. Every color, radius, and spacing scale flows from standard Tailwind v4 tokens.
          </p>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3.5 font-mono text-xs">
            <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-foreground">
              {cliCommand}
            </code>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopyCli}
              className="h-7 shrink-0 gap-1.5 px-2 text-xs"
            >
              {copiedCli ? (
                <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedCli ? "Copied" : "Copy"}</span>
            </Button>
          </div>
        </div>

        <div className="divide-y divide-border border-y border-border lg:col-span-7">
          {[
            {
              title: "Headless Base UI accessibility",
              body: "Keyboard navigation, focus management, ARIA roles, and reduced-motion support engineered into 60 primitives and 15 blocks.",
            },
            {
              title: "Parametric Tailwind v4 tokens",
              body: "Swap surface ladders, primary accents, border radii, and global spacing density from a single stylesheet without touching JSX.",
            },
            {
              title: "CLI presets & MCP server",
              body: "Bootstrap themes with @usalyt/cli and expose every component contract to AI coding tools through @usalyt/mcp-server.",
            },
          ].map((item) => (
            <div key={item.title} className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-8">
              <h3 className="m-0 text-sm font-semibold text-foreground sm:col-span-5">
                {item.title}
              </h3>
              <p className="m-0 text-sm leading-relaxed text-muted-foreground sm:col-span-7">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
