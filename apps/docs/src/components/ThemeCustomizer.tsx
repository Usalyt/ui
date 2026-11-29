import * as React from "react";
import {
  Check,
  Code2,
  Copy,
  Link2,
  Moon,
  RotateCcw,
  Sun,
  Terminal,
} from "lucide-react";
import {
  Button,
  InstrumentMetricsGrid,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@usalyt/ui";
import {
  buildScopedThemeVars,
  decodeThemePreset,
  DEFAULT_SEMANTIC_COLORS,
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
  type ThemeSemanticKey,
} from "../../../../packages/registry/src/theme-presets";
import { LiveWorkspaceShowcase } from "./LiveWorkspaceShowcase";
import { PaletteSpecSheet } from "./PaletteSpecSheet";
import {
  clearActiveDocsThemePreset,
  loadActiveDocsThemeConfig,
  saveActiveDocsThemePreset,
} from "../lib/theme-preset-store";

interface ThemeCustomizerProps {
  lang?: "en" | "es";
}

const SEMANTIC_SWATCH_PRESETS: Record<ThemeSemanticKey, { label: string; swatches: string[] }> = {
  success: {
    label: "Success",
    swatches: ["#1e8e3e", "#059669", "#15803d", "#0d9488"],
  },
  warning: {
    label: "Warning",
    swatches: ["#d97706", "#ea580c", "#ca8a04", "#b45309"],
  },
  danger: {
    label: "Danger",
    swatches: ["#b91c1c", "#dc2626", "#e11d48", "#be123c"],
  },
  info: {
    label: "Info",
    swatches: ["#027a9e", "#0284c7", "#2563eb", "#4f46e5"],
  },
};

function renderCssLine(line: string): React.ReactNode {
  const trimmed = line.trim();
  if (!trimmed) return " ";

  if (trimmed.startsWith("/*")) {
    return <span className="text-muted-foreground/80">{line}</span>;
  }

  const atRuleMatch = line.match(/^(\s*)(@[a-z-]+)(.*)$/i);
  if (atRuleMatch) {
    return (
      <>
        {atRuleMatch[1]}
        <span className="font-medium text-primary">{atRuleMatch[2]}</span>
        <span className="text-foreground">{atRuleMatch[3]}</span>
      </>
    );
  }

  const declMatch = line.match(/^(\s*)(--[a-z0-9-]+|[a-z-]+)(\s*:\s*)(.+?)(;?)$/i);
  if (declMatch) {
    const [, indent, prop, colon, rawVal, semi] = declMatch;
    const hexMatch = rawVal.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    return (
      <>
        {indent}
        <span className="text-iris-violet-foreground">{prop}</span>
        <span className="text-muted-foreground">{colon}</span>
        {hexMatch && (
          <span
            aria-hidden="true"
            className="mr-1.5 inline-block h-2.5 w-2.5 translate-y-[1px] rounded-[2px] border border-foreground/25 align-baseline"
            style={{ backgroundColor: rawVal.trim() }}
          />
        )}
        <span className="text-pulse-green-foreground">{rawVal}</span>
        <span className="text-muted-foreground">{semi}</span>
      </>
    );
  }

  if (trimmed === "}" || trimmed === "{") {
    return <span className="text-muted-foreground">{line}</span>;
  }

  return <span className="font-medium text-signal-teal-foreground">{line}</span>;
}

export function ThemeCustomizer({ lang = "en" }: ThemeCustomizerProps) {
  const [config, setConfig] = React.useState<ThemePresetConfig>(() => ({
    ...DEFAULT_THEME_CONFIG,
  }));
  const [previewMode, setPreviewMode] = React.useState<ThemePolarity>(
    DEFAULT_THEME_CONFIG.defaultMode
  );
  const [customHexInput, setCustomHexInput] = React.useState("#c83e0b");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const userToggledModeRef = React.useRef(false);
  const hydratedRef = React.useRef(false);

  // Read URL preset on mount, else restore 1-hour cached docs preset, else sync Graphite to site polarity.
  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const readSiteTheme = (): ThemePolarity =>
      document.documentElement.dataset.theme === "dark" ||
      document.documentElement.classList.contains("dark")
        ? "dark"
        : "light";

    const syncHexInput = (cfg: ThemePresetConfig, mode: ThemePolarity) => {
      if (isValidHexColor(cfg.accent)) {
        setCustomHexInput(cfg.accent);
      } else if (cfg.accent in THEME_ACCENTS) {
        setCustomHexInput(
          THEME_ACCENTS[cfg.accent as ThemeAccentId][mode].primary
        );
      }
    };

    const search = window.location.search;
    if (search.length > 1) {
      const decoded = decodeThemePreset(search);
      setConfig(decoded);
      setPreviewMode(decoded.defaultMode);
      userToggledModeRef.current = true;
      syncHexInput(decoded, decoded.defaultMode);
      saveActiveDocsThemePreset(decoded);
      hydratedRef.current = true;
      return;
    }

    const cached = loadActiveDocsThemeConfig();
    const initialSite = readSiteTheme();

    if (cached) {
      const mode = cached.base === "graphite" ? initialSite : cached.defaultMode;
      setConfig(cached);
      setPreviewMode(mode);
      if (cached.base !== "graphite") {
        userToggledModeRef.current = true;
      }
      syncHexInput(cached, mode);
      hydratedRef.current = true;
    } else {
      setPreviewMode(initialSite);
      setConfig((prev) => ({ ...prev, defaultMode: initialSite }));
      hydratedRef.current = true;
    }

    const observer = new MutationObserver(() => {
      if (userToggledModeRef.current) return;
      const next = readSiteTheme();
      setPreviewMode(next);
      setConfig((prev) =>
        prev.base === "graphite" ? { ...prev, defaultMode: next } : prev
      );
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => observer.disconnect();
  }, []);

  // Persist every customization across the entire docs site (1-hour TTL cache).
  React.useEffect(() => {
    if (!hydratedRef.current) return;
    saveActiveDocsThemePreset(config);
  }, [config]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const encoded = encodeThemePreset(config);
    const nextSearch =
      encoded === "graphite"
        ? ""
        : encoded.includes("=")
          ? `?${encoded}`
          : `?preset=${encodeURIComponent(encoded)}`;
    const nextUrl = `${window.location.pathname}${nextSearch}`;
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

  const applyPreset = (presetId: string, presetConfig: ThemePresetConfig) => {
    if (presetId === "graphite" && typeof document !== "undefined") {
      const siteMode: ThemePolarity =
        document.documentElement.dataset.theme === "dark" ||
        document.documentElement.classList.contains("dark")
          ? "dark"
          : "light";
      userToggledModeRef.current = false;
      setConfig({ ...presetConfig, defaultMode: siteMode });
      setPreviewMode(siteMode);
      setCustomHexInput(THEME_ACCENTS["signal-orange"][siteMode].primary);
      return;
    }

    userToggledModeRef.current = true;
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

  const updateSemantic = (key: ThemeSemanticKey, hex: string) => {
    setConfig((prev) => ({
      ...prev,
      semantic: {
        ...(prev.semantic ?? {}),
        [key]: hex.toLowerCase(),
      },
    }));
  };

  const resetSemantics = () => {
    setConfig((prev) => {
      const { semantic: _removed, ...rest } = prev;
      return rest;
    });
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

  const activePresetId =
    !config.semantic &&
    config.base === "graphite" &&
    config.accent === "signal-orange" &&
    config.radius === "md" &&
    config.density === "default" &&
    config.font === "inter"
      ? "graphite"
      : NAMED_THEME_PRESETS.find((p) => encodeThemePreset(p.config) === presetCode)?.id;

  const hasSemanticOverrides = Boolean(
    config.semantic && Object.keys(config.semantic).length > 0
  );

  return (
    <div className="usalyt-studio not-content flex w-full flex-col gap-14 pb-24">
      {/* Opening Header + Spacious Horizontal Studio Bar */}
      <header className="flex flex-col gap-8 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Theme Studio
            </h1>
            <p className="m-0 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {lang === "es"
                ? "Ajusta superficies, acento principal, colores semánticos, radio y densidad en vivo sobre componentes reales y exporta con @usalyt/cli."
                : "Tune surfaces, primary accent, semantic telemetry colors, radius, and spacing density live across real workspaces, then apply in one command."}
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
              onClick={() => {
                clearActiveDocsThemePreset();
                applyPreset("graphite", DEFAULT_THEME_CONFIG);
              }}
              className="gap-1.5 text-xs text-muted-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </Button>
          </div>
        </div>

        {/* Horizontal Studio Control Strip */}
        <div
          aria-label="Theme studio controls"
          className="flex flex-col gap-6 border-y border-border py-6"
        >
          {/* Row 1: Unified Presets + Polarity toggle */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {NAMED_THEME_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                const dotMode =
                  preset.id === "graphite" ? previewMode : preset.config.defaultMode;
                const rawDotColor =
                  preset.config.accent in THEME_ACCENTS
                    ? THEME_ACCENTS[preset.config.accent as ThemeAccentId][dotMode].primary
                    : preset.config.accent;
                const dotColor =
                  preset.config.accent === "monochrome" && isSelected
                    ? "#a1a1aa"
                    : rawDotColor;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.id, preset.config)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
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
              {(["light", "dark"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    userToggledModeRef.current = true;
                    setPreviewMode(mode);
                    setConfig((prev) => ({ ...prev, defaultMode: mode }));
                  }}
                  aria-pressed={previewMode === mode}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1 font-medium capitalize transition-colors duration-150 cursor-pointer ${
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

          {/* Row 2: Surface, Primary Accent, Radius, Spacing, Font */}
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-border/60 pt-5 text-xs">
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

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-muted-foreground">Primary</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(Object.keys(THEME_ACCENTS) as ThemeAccentId[]).map((accentId) => {
                  const spec = THEME_ACCENTS[accentId];
                  const modeHex = spec[previewMode].primary;
                  const active = config.accent === accentId;
                  return (
                    <button
                      key={accentId}
                      type="button"
                      title={spec.label}
                      aria-label={`Primary ${spec.label}`}
                      aria-pressed={active}
                      onClick={() => {
                        setConfig((prev) => ({ ...prev, accent: accentId }));
                        setCustomHexInput(modeHex);
                      }}
                      className={`h-6 w-6 rounded-full border transition-transform duration-150 cursor-pointer ${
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
                  aria-label="Custom primary hex color"
                  value={isValidHexColor(customHexInput) ? customHexInput : "#c83e0b"}
                  onChange={(e) => {
                    const hex = e.target.value.toLowerCase();
                    setCustomHexInput(hex);
                    setConfig((prev) => ({ ...prev, accent: hex }));
                  }}
                  className="ml-1 h-6 w-6 cursor-pointer rounded-full border border-border bg-transparent p-0"
                />
              </div>
            </div>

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
                      className={`rounded-sm px-2 py-1 text-[11px] tabular-nums transition-colors duration-150 cursor-pointer ${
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
                      className={`rounded-sm px-2 py-1 text-[11px] tabular-nums transition-colors duration-150 cursor-pointer ${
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

          {/* Row 3: Semantic Telemetry Color Editor (Success, Warning, Danger, Info) */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border/60 pt-5 text-xs">
            <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
              <span className="font-medium text-muted-foreground">Semantic palette</span>
              {(["success", "warning", "danger", "info"] as const).map((key) => {
                const meta = SEMANTIC_SWATCH_PRESETS[key];
                const currentHex =
                  config.semantic?.[key] ?? DEFAULT_SEMANTIC_COLORS[previewMode][key];
                return (
                  <div key={key} className="flex items-center gap-2">
                    <span className="text-muted-foreground">{meta.label}</span>
                    <div className="flex items-center gap-1">
                      {meta.swatches.map((swatchHex) => {
                        const isSelected = currentHex.toLowerCase() === swatchHex.toLowerCase();
                        return (
                          <button
                            key={swatchHex}
                            type="button"
                            title={`${meta.label} ${swatchHex}`}
                            aria-label={`${meta.label} ${swatchHex}`}
                            aria-pressed={isSelected}
                            onClick={() => updateSemantic(key, swatchHex)}
                            className={`h-5 w-5 rounded-full border transition-transform duration-150 cursor-pointer ${
                              isSelected
                                ? "scale-110 border-foreground ring-1 ring-ring ring-offset-1 ring-offset-background"
                                : "border-border hover:scale-105"
                            }`}
                            style={{ backgroundColor: swatchHex }}
                          />
                        );
                      })}
                      <input
                        type="color"
                        aria-label={`Custom ${meta.label} color`}
                        value={isValidHexColor(currentHex) ? currentHex : meta.swatches[0]}
                        onChange={(e) => updateSemantic(key, e.target.value)}
                        className="ml-0.5 h-5 w-5 cursor-pointer rounded-full border border-border bg-transparent p-0"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {hasSemanticOverrides && (
              <button
                type="button"
                onClick={resetSemantics}
                className="text-xs font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors duration-150 hover:text-foreground cursor-pointer"
              >
                Reset semantic colors
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Centerpiece: Full-Width Framed Live App Showcase */}
      <LiveWorkspaceShowcase scopedVars={scopedVars} previewMode={previewMode} />

      {/* Live Scoped Industrial Telemetry Instruments */}
      <div
        data-theme={previewMode}
        style={scopedVars as React.CSSProperties}
        className={`${
          previewMode === "dark" ? "dark" : ""
        } rounded-2xl border border-border bg-background p-5 sm:p-8`}
      >
        <InstrumentMetricsGrid />
      </div>

      {/* Generated Theme Palette & Spec Sheet */}
      <PaletteSpecSheet
        config={config}
        previewMode={previewMode}
        onDensityChange={(density) => setConfig((prev) => ({ ...prev, density }))}
      />

      {/* Clean Export Panel (CLI Preset + Generated Theme CSS) */}
      <section aria-label="Export theme preset" className="flex flex-col gap-4">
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

          <TabsContent value="cli" className="flex flex-col gap-3">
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

          <TabsContent value="css" className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-secondary/45 px-4 py-2.5 sm:px-5">
                <div className="flex items-center gap-2.5 font-mono text-xs">
                  <span className="font-medium text-foreground">usalyt-theme.css</span>
                  <span className="text-muted-foreground tabular-nums">
                    {generatedCss.trimEnd().split("\n").length} lines
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy("css", generatedCss)}
                  className="h-7 gap-1.5 px-2.5 text-xs"
                >
                  {copiedKey === "css" ? (
                    <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedKey === "css" ? "Copied CSS" : "Copy CSS"}</span>
                </Button>
              </div>
              <div className="max-h-[26rem] overflow-auto bg-background/70 py-3 font-mono text-[13px] leading-relaxed">
                <table className="w-full border-collapse">
                  <tbody>
                    {generatedCss
                      .trimEnd()
                      .split("\n")
                      .map((line, index) => (
                        <tr key={index} className="hover:bg-secondary/35">
                          <td
                            aria-hidden="true"
                            className="w-11 select-none border-r border-border/50 px-3 py-0.5 text-right text-[11px] text-muted-foreground/60 tabular-nums align-top"
                          >
                            {index + 1}
                          </td>
                          <td className="px-4 py-0.5 whitespace-pre align-top">
                            {renderCssLine(line)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
