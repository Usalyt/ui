import * as React from "react";
import { Check, Copy } from "lucide-react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { Button, InstrumentMetricsGrid } from "@usalyt/ui";
import {
  buildScopedThemeVars,
  encodeThemePreset,
  NAMED_THEME_PRESETS,
  THEME_ACCENTS,
  type ThemeAccentId,
  type ThemePolarity,
} from "../../../../packages/registry/src/theme-presets";
import { LiveWorkspaceShowcase } from "./LiveWorkspaceShowcase";
import { PaletteSpecSheet } from "./PaletteSpecSheet";
import { LandingHero } from "./landing/LandingHero";
import { HalftoneTextureBand } from "./landing/HeroGeometry";
import {
  clearActiveDocsThemePreset,
  getSurfacePatternBackgroundStyle,
  loadActiveDocsThemeConfig,
  saveActiveDocsThemePreset,
} from "../lib/theme-preset-store";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Reads and tracks `<html data-theme>` so the default `Graphite` preset
 * automatically adapts between Light (Anodized Chalk) and Dark (Matte Graphite)
 * whenever the visitor toggles the site theme.
 */
function useSitePolarity(): ThemePolarity {
  const [polarity, setPolarity] = React.useState<ThemePolarity>("light");

  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const read = (): ThemePolarity =>
      document.documentElement.dataset.theme === "dark" ||
      document.documentElement.classList.contains("dark")
        ? "dark"
        : "light";

    setPolarity(read());
    const observer = new MutationObserver(() => setPolarity(read()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, []);

  return polarity;
}

/**
 * Pure inline SVG industrial geometric accent motif inspired by Swiss/hardware
 * cassette & instrument graphics (quarter-arcs, diagonal hatch cut, dot column).
 */
function GraphiteGeometricFigure({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 64" aria-hidden="true" className={`h-12 w-auto select-none ${className}`}>
      {/* Concentric quarter-arcs */}
      <path
        d="M 8 56 A 48 48 0 0 1 56 8"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="7"
      />
      <path
        d="M 22 56 A 34 34 0 0 1 56 22"
        fill="none"
        stroke="var(--color-foreground)"
        strokeWidth="7"
      />
      <path
        d="M 36 56 A 20 20 0 0 1 56 36"
        fill="none"
        stroke="var(--color-foreground)"
        strokeOpacity="0.32"
        strokeWidth="7"
      />

      {/* Diagonal precision stripes */}
      {[0, 1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={74 + i * 9}
          y1="56"
          x2={92 + i * 9}
          y2="8"
          stroke={i === 0 ? "var(--color-primary)" : "var(--color-foreground)"}
          strokeOpacity={i === 0 ? 1 : 0.72}
          strokeWidth="3.5"
        />
      ))}

      {/* Circular dot-matrix column */}
      {[0, 1, 2].map((col) =>
        [0, 1, 2, 3].map((row) => (
          <circle
            key={`${col}-${row}`}
            cx={146 + col * 11}
            cy={14 + row * 12}
            r="3.2"
            fill={col === 2 && row === 0 ? "var(--color-primary)" : "var(--color-foreground)"}
            fillOpacity={col === 2 && row === 0 ? 1 : 0.25 + row * 0.16}
          />
        )),
      )}
    </svg>
  );
}

/**
 * Graphite landing showcase for Usalyt documentation:
 * Interlocking Swiss/Bauhaus modular hero -> Framer layoutId preset switcher &
 * live framed workspace -> halftone dot-matrix transition -> Graphite
 * instrument metrics grid -> Bauhaus palette spec sheet -> editorial architecture band.
 */
export function LandingShowcase() {
  const sitePolarity = useSitePolarity();
  const prefersReduced = useReducedMotion();
  const [presetIndex, setPresetIndex] = React.useState(0);
  const [customStoredConfig, setCustomStoredConfig] = React.useState<
    (typeof NAMED_THEME_PRESETS)[number]["config"] | null
  >(null);
  const [copiedCli, setCopiedCli] = React.useState(false);

  // Hydrate from 1-hour cached docs preset so Landing reflects Studio / global choice.
  React.useEffect(() => {
    const cached = loadActiveDocsThemeConfig();
    if (!cached) return;
    const encoded = encodeThemePreset(cached);
    const matchIdx = NAMED_THEME_PRESETS.findIndex((p) => encodeThemePreset(p.config) === encoded);
    if (matchIdx >= 0) {
      setPresetIndex(matchIdx);
      setCustomStoredConfig(null);
    } else {
      setCustomStoredConfig(cached);
    }
  }, []);

  const activePreset = NAMED_THEME_PRESETS[presetIndex] ?? NAMED_THEME_PRESETS[0];
  const baseConfig = customStoredConfig ?? activePreset.config;
  const activePresetLabel = customStoredConfig ? "Custom preset" : activePreset.label;
  const isGraphiteDefault = !customStoredConfig && activePreset.id === "graphite";

  const previewMode: ThemePolarity = isGraphiteDefault ? sitePolarity : baseConfig.defaultMode;

  const activeConfig = React.useMemo(
    () => ({
      ...baseConfig,
      defaultMode: previewMode,
    }),
    [baseConfig, previewMode],
  );

  const handleSelectPreset = (index: number) => {
    const nextPreset = NAMED_THEME_PRESETS[index] ?? NAMED_THEME_PRESETS[0];
    setPresetIndex(index);
    setCustomStoredConfig(null);
    if (nextPreset.id === "graphite") {
      clearActiveDocsThemePreset();
    } else {
      saveActiveDocsThemePreset(nextPreset.config);
    }
  };

  const scopedVars = React.useMemo(
    () => buildScopedThemeVars(activeConfig, previewMode),
    [activeConfig, previewMode],
  );

  const surfacePatternStyle = React.useMemo(
    () => getSurfacePatternBackgroundStyle(scopedVars),
    [scopedVars],
  );

  const cliCommand = `npx usalyt init --yes --preset "${encodeThemePreset(activeConfig)}"`;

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
    <MotionConfig reducedMotion="user">
      <div className="usalyt-landing not-content flex w-full flex-col gap-16 pt-2 pb-28 sm:gap-20 sm:pt-4">
        {/* Interlocking Modular Hero Canvas */}
        <LandingHero
          activeConfig={activeConfig}
          activePresetLabel={activePresetLabel}
          previewMode={previewMode}
          sitePolarity={sitePolarity}
        />

        {/* Interactive Framed Workspace Stage + Spring Preset Switcher */}
        <motion.section
          aria-label="Interactive component showcase"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.52, ease: EASE_OUT }}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Theme presets"
              className="flex flex-wrap items-center gap-1.5 rounded-full border border-border bg-card/80 p-1"
            >
              {NAMED_THEME_PRESETS.map((preset, index) => {
                const isSelected = !customStoredConfig && index === presetIndex;
                const pillMode =
                  preset.id === "graphite" ? sitePolarity : preset.config.defaultMode;
                const rawDotColor =
                  preset.config.accent in THEME_ACCENTS
                    ? THEME_ACCENTS[preset.config.accent as ThemeAccentId][pillMode].primary
                    : preset.config.accent;
                const dotColor =
                  preset.config.accent === "monochrome" && isSelected ? "#a1a1aa" : rawDotColor;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(index)}
                    aria-pressed={isSelected}
                    className={`relative inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      isSelected ? "text-background" : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="landing-preset-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-0 rounded-full bg-foreground"
                      />
                    )}
                    <span
                      aria-hidden="true"
                      className="relative z-10 h-2.5 w-2.5 rounded-full border border-foreground/25"
                      style={{ backgroundColor: dotColor }}
                    />
                    <span className="relative z-10">{preset.label}</span>
                  </button>
                );
              })}
            </div>

            <a
              href={`/themes/?preset=${encodeURIComponent(activePreset.id)}`}
              className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-foreground"
            >
              Customize this preset in Studio →
            </a>
          </div>

          <LiveWorkspaceShowcase scopedVars={scopedVars} previewMode={previewMode} compact />
        </motion.section>

        {/* Procedural Halftone Dot-Matrix Texture Transition */}
        <HalftoneTextureBand
          columns={68}
          rows={4}
          direction="center"
          className="h-9 text-foreground/45"
        />

        {/* Graphite Industrial Instrument Metrics Band (live-scoped to active preset) */}
        <motion.section
          aria-label="Industrial telemetry instruments"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.52, ease: EASE_OUT }}
          className="flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="m-0 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Tactile instruments, zero bloat.
              </h2>
              <p className="m-0 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Hatched progress tracks, barcode tick meters, dot-matrix gauges, and radial dials
                built strictly on CSS custom properties.
              </p>
            </div>
            <GraphiteGeometricFigure className="hidden sm:block" />
          </div>

          <div
            data-theme={previewMode}
            style={{ ...(scopedVars as React.CSSProperties), ...surfacePatternStyle }}
            className={`${
              previewMode === "dark" ? "dark" : ""
            } rounded-2xl border border-border bg-background p-5 sm:p-8`}
          >
            <InstrumentMetricsGrid />
          </div>
        </motion.section>

        {/* Live Generated Palette & Spec Sheet */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.52, ease: EASE_OUT }}
        >
          <PaletteSpecSheet config={activeConfig} previewMode={previewMode} />
        </motion.div>

        {/* Below-the-Fold Editorial Architecture Grid + Design References Link */}
        <motion.section
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.52, ease: EASE_OUT }}
          className="grid grid-cols-1 gap-14 pt-4 lg:grid-cols-12"
        >
          <div className="flex flex-col gap-5 lg:col-span-5">
            <GraphiteGeometricFigure />
            <h2 className="m-0 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Zero lock-in, one CSS source of truth.
            </h2>
            <p className="m-0 text-sm leading-relaxed text-muted-foreground">
              Install primitives as an npm package or pull clean TypeScript files into your own
              tree. Every color, radius, and spacing scale flows from standard Tailwind v4 tokens.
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
            <a
              href="/getting-started/design-references/"
              className="w-fit text-xs font-medium text-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:decoration-foreground"
            >
              Read the Graphite design philosophy &amp; references →
            </a>
          </div>

          <div className="divide-y divide-border border-y border-border lg:col-span-7">
            {[
              {
                title: "Headless Base UI accessibility",
                body: "Keyboard navigation, focus management, ARIA roles, and reduced-motion support engineered into 88 primitives and 20 operational blocks.",
              },
              {
                title: "Full semantic & surface customization",
                body: "Customize primary accents, Success, Warning, Danger, and Info telemetry colors with automatic WCAG AA contrast calibration in both modes.",
              },
              {
                title: "CLI presets & MCP server",
                body: "Bootstrap Graphite, Nothing, or Linear themes with @usalyt/cli and expose every component contract to coding agents through @usalyt/mcp-server.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="grid grid-cols-1 gap-3 py-7 sm:grid-cols-12 sm:gap-8"
              >
                <h3 className="m-0 text-sm font-semibold text-foreground sm:col-span-5">
                  {item.title}
                </h3>
                <p className="m-0 text-sm leading-relaxed text-muted-foreground sm:col-span-7">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </motion.section>
      </div>
    </MotionConfig>
  );
}
