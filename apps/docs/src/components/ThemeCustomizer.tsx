import * as React from "react";
import { Check, Code2, Copy, Link2, Moon, RotateCcw, Sun, Terminal } from "lucide-react";
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from "@usalyt/ui";
import {
  buildScopedThemeVars,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isValidHexColor,
  NAMED_THEME_PRESETS,
  renderThemeOverrideCss,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_DENSITIES,
  THEME_FONTS,
  THEME_RADII,
  type ThemeAccentId,
  type ThemeBaseId,
  type ThemeDensityId,
  type ThemeFontId,
  type ThemePolarity,
  type ThemePresetConfig,
  type ThemeRadiusId,
} from "../../../../packages/registry/src/theme-presets";
import { LiveWorkspaceShowcase } from "./LiveWorkspaceShowcase";
import { PaletteSpecSheet } from "./PaletteSpecSheet";

interface ThemeCustomizerProps {
  lang?: "en" | "es";
}

export function ThemeCustomizer({ lang = "en" }: ThemeCustomizerProps) {
  const [config, setConfig] = React.useState<ThemePresetConfig>(() => ({
    ...DEFAULT_THEME_CONFIG,
  }));
  const [previewMode, setPreviewMode] = React.useState<ThemePolarity>("dark");
  const [customHexInput, setCustomHexInput] = React.useState("#5e6ad2");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const search = window.location.search;
    if (search.length > 1) {
      const decoded = decodeThemePreset(search);
      setConfig(decoded);
      setPreviewMode(decoded.defaultMode);
      if (isValidHexColor(decoded.accent)) {
        setCustomHexInput(decoded.accent);
      } else if (decoded.accent in THEME_ACCENTS) {
        setCustomHexInput(
          THEME_ACCENTS[decoded.accent as ThemeAccentId][decoded.defaultMode].primary
        );
      }
    }
  }, []);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const encoded = encodeThemePreset(config);
    const nextSearch =
      encoded === "linear"
        ? ""
        : encoded.includes("=")
          ? `?${encoded}`
          : `?preset=${encodeURIComponent(encoded)}`;
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, [config]);

  const scopedVars = React.useMemo(
    () => buildScopedThemeVars(config, previewMode),
    [config, previewMode]
  );
  const presetCode = React.useMemo(() => encodeThemePreset(config), [config]);
  const generatedCss = React.useMemo(() => renderThemeOverrideCss(config), [config]);
  const cliInitCommand = `pnpm dlx @usalyt/cli init --yes --preset "${presetCode}"`;
  const cliApplyCommand = `pnpm dlx @usalyt/cli theme apply --preset "${presetCode}"`;

  const applyPreset = (presetConfig: ThemePresetConfig) => {
    setConfig({ ...presetConfig });
    setPreviewMode(presetConfig.defaultMode);
    if (isValidHexColor(presetConfig.accent)) {
      setCustomHexInput(presetConfig.accent);
    } else if (presetConfig.accent in THEME_ACCENTS) {
      setCustomHexInput(
        THEME_ACCENTS[presetConfig.accent as ThemeAccentId][presetConfig.defaultMode].primary
      );
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      // Clipboard unavailable.
    }
  };

  const activePresetId = NAMED_THEME_PRESETS.find(
    (p) => encodeThemePreset(p.config) === presetCode
  )?.id;

  return (
    <div className="usalyt-studio not-content flex w-full flex-col gap-14 pb-24">
      {/* Opening Header + Spacious Horizontal Studio Bar */}
      <header className="flex flex-col gap-8 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {lang === "es" ? "Theme Studio" : "Theme Studio"}
            </h1>
            <p className="m-0 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {lang === "es"
                ? "Ajusta superficies, acento, radio y densidad en vivo sobre una interfaz real, inspecciona la paleta generada y exporta con @usalyt/cli."
                : "Tune surfaces, accent, radius, and spacing density on a live workspace, inspect the generated palette, and apply it in one command."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                handleCopy(
                  "share",
                  typeof window !== "undefined" ? window.location.href : ""
                )
              }
              className="gap-2 px-3.5 text-xs"
            >
              {copiedKey === "share" ? (
                <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
              ) : (
                <Link2 className="h-3.5 w-3.5" />
              )}
              <span>{copiedKey === "share" ? "Link copied" : "Share preset"}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => applyPreset(DEFAULT_THEME_CONFIG)}
              className="gap-1.5 text-xs text-muted-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          </div>
        </div>

        {/* Single Horizontal Studio Control Strip */}
        <div
          aria-label="Theme studio controls"
          className="flex flex-col gap-6 border-y border-border py-6"
        >
          {/* Row 1: Curated Presets + Mode toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {NAMED_THEME_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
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
                    onClick={() => applyPreset(preset.config)}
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

            <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 text-xs">
              {(["dark", "light"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setPreviewMode(mode);
                    setConfig((prev) => ({ ...prev, defaultMode: mode }));
                  }}
                  aria-pressed={previewMode === mode}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1 font-medium capitalize transition-colors cursor-pointer ${
                    previewMode === mode
                      ? "bg-card text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {mode === "dark" ? (
                    <Moon className="h-3.5 w-3.5" />
                  ) : (
                    <Sun className="h-3.5 w-3.5" />
                  )}
                  <span>{mode}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Row 2: Orthogonal Token Axes (Surface, Accent Dots + Picker, Radius, Density, Font) */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-border/60 pt-5 text-xs">
            {/* Surface Base Select */}
            <label className="flex items-center gap-2">
              <span className="text-muted-foreground">Surface</span>
              <select
                aria-label="Surface base"
                value={config.base}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, base: e.target.value as ThemeBaseId }))
                }
                className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {(Object.keys(THEME_BASES) as ThemeBaseId[]).map((baseId) => (
                  <option key={baseId} value={baseId} className="bg-popover text-popover-foreground">
                    {THEME_BASES[baseId].label}
                  </option>
                ))}
              </select>
            </label>

            {/* Accent Circular Swatch Picker */}
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Accent</span>
              <div className="flex items-center gap-1.5">
                {(Object.keys(THEME_ACCENTS) as ThemeAccentId[]).map((accentId) => {
                  const spec = THEME_ACCENTS[accentId];
                  const modeHex = spec[previewMode].primary;
                  const active = config.accent === accentId;
                  return (
                    <button
                      key={accentId}
                      type="button"
                      title={spec.label}
                      aria-label={`Accent ${spec.label}`}
                      aria-pressed={active}
                      onClick={() => {
                        setConfig((prev) => ({ ...prev, accent: accentId }));
                        setCustomHexInput(modeHex);
                      }}
                      className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                        active
                          ? "scale-110 border-foreground ring-2 ring-ring ring-offset-2 ring-offset-background"
                          : "border-border hover:scale-105"
                      }`}
                      style={{ backgroundColor: modeHex }}
                    />
                  );
                })}
                <input
                  type="color"
                  aria-label="Custom accent hex color"
                  value={isValidHexColor(customHexInput) ? customHexInput : "#5e6ad2"}
                  onChange={(e) => {
                    const hex = e.target.value.toLowerCase();
                    setCustomHexInput(hex);
                    setConfig((prev) => ({ ...prev, accent: hex }));
                  }}
                  className="ml-1 h-6 w-6 cursor-pointer rounded-full border border-border bg-transparent p-0"
                />
              </div>
            </div>

            {/* Radius Segmented Control */}
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Radius</span>
              <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 font-mono">
                {(Object.keys(THEME_RADII) as ThemeRadiusId[]).map((radiusId) => {
                  const spec = THEME_RADII[radiusId];
                  const active = config.radius === radiusId;
                  return (
                    <button
                      key={radiusId}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, radius: radiusId }))}
                      aria-pressed={active}
                      className={`rounded-sm px-2 py-1 text-[11px] tabular-nums transition-colors cursor-pointer ${
                        active
                          ? "bg-card font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {spec.basePx}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Density Segmented Control */}
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Spacing</span>
              <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 font-mono">
                {(Object.keys(THEME_DENSITIES) as ThemeDensityId[]).map((densityId) => {
                  const spec = THEME_DENSITIES[densityId];
                  const active = config.density === densityId;
                  return (
                    <button
                      key={densityId}
                      type="button"
                      onClick={() => setConfig((prev) => ({ ...prev, density: densityId }))}
                      aria-pressed={active}
                      className={`rounded-sm px-2 py-1 text-[11px] tabular-nums transition-colors cursor-pointer ${
                        active
                          ? "bg-card font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {spec.percent}%
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font Select */}
            <label className="flex items-center gap-2">
              <span className="text-muted-foreground">Font</span>
              <select
                aria-label="Font family"
                value={config.font}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, font: e.target.value as ThemeFontId }))
                }
                className="rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {(Object.keys(THEME_FONTS) as ThemeFontId[]).map((fontId) => (
                  <option key={fontId} value={fontId} className="bg-popover text-popover-foreground">
                    {THEME_FONTS[fontId].label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      {/* Centerpiece: Full-Width Framed Live App Showcase (Image 2 composition) */}
      <LiveWorkspaceShowcase scopedVars={scopedVars} previewMode={previewMode} />

      {/* Generated Theme Palette & Spec Sheet (Image 3 composition — in English) */}
      <PaletteSpecSheet
        config={config}
        previewMode={previewMode}
        onDensityChange={(density) => setConfig((prev) => ({ ...prev, density }))}
      />

      {/* Clean Export Panel (CLI Preset + Generated Theme CSS) */}
      <section aria-label="Export theme preset" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-semibold tracking-tight text-foreground">
            Export template
          </h2>
          <span className="font-mono text-xs text-muted-foreground">
            preset: {presetCode}
          </span>
        </div>

        <Tabs defaultValue="cli">
          <TabsList>
            <TabsTrigger value="cli" className="gap-1.5">
              <Terminal className="h-3.5 w-3.5" />
              <span>CLI command</span>
            </TabsTrigger>
            <TabsTrigger value="css" className="gap-1.5">
              <Code2 className="h-3.5 w-3.5" />
              <span>Theme CSS</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cli" className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 font-mono text-xs">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-foreground">
                {cliInitCommand}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy("cli-init", cliInitCommand)}
                className="h-7 shrink-0 gap-1.5 px-2.5 text-xs"
              >
                {copiedKey === "cli-init" ? (
                  <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === "cli-init" ? "Copied" : "Copy"}</span>
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 font-mono text-xs">
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-foreground">
                {cliApplyCommand}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopy("cli-apply", cliApplyCommand)}
                className="h-7 shrink-0 gap-1.5 px-2.5 text-xs"
              >
                {copiedKey === "cli-apply" ? (
                  <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === "cli-apply" ? "Copied" : "Copy"}</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="css" className="space-y-3">
            <div className="flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy("css", generatedCss)}
                className="gap-1.5 text-xs"
              >
                {copiedKey === "css" ? (
                  <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === "css" ? "Copied CSS" : "Copy CSS"}</span>
              </Button>
            </div>
            <pre className="m-0 max-h-96 overflow-auto rounded-lg border border-border bg-card p-5 font-mono text-xs leading-relaxed text-foreground">
              <code>{generatedCss}</code>
            </pre>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
