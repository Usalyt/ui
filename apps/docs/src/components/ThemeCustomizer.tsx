import * as React from "react";
import { Check, Copy, Moon, RotateCcw, Sun, Terminal, Code2, Link2 } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  AuthForm,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EvaluationSummaryReport,
  HeuristicFindingCard,
  Input,
  Label,
  StatsCardGrid,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@usalyt/ui";
import {
  buildScopedThemeVars,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  isValidHexColor,
  NAMED_THEME_PRESETS,
  renderThemeOverrideCss,
  resolveAccentTokens,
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

interface ThemeCustomizerProps {
  lang?: "en" | "es";
}

const SAMPLE_HEURISTICS = [
  { id: "H1", name: "Visibility of system status", score: 75, findingCount: 3 },
  { id: "H2", name: "Match between system and real world", score: 90, findingCount: 1 },
  { id: "H3", name: "User control and freedom", score: 65, findingCount: 4 },
  { id: "H4", name: "Consistency and standards", score: 85, findingCount: 2 },
];

const SAMPLE_FINDING = {
  id: "finding-h1-01",
  heuristicId: "H1",
  heuristicTitle: "Visibility of System Status",
  severity: "CRITICAL" as const,
  rating: 4,
  selector: "button#complete-purchase.btn-primary",
  description:
    "The submit control provides no pending feedback while processing checkout requests, causing duplicate submissions.",
  createdAt: "2 Sep 2026",
  evaluatorName: "María R.",
};

const SAMPLE_STATS = [
  { id: "s1", title: "Active components", value: "75", change: "+12%", trend: "up" as const, description: "MIT open-code" },
  { id: "s2", title: "Contrast compliance", value: "100%", change: "AA", trend: "neutral" as const, description: "Dark & light verified" },
  { id: "s3", title: "Bundle overhead", value: "0 KB", change: "CSS-first", trend: "up" as const, description: "Tailwind v4 tokens" },
];

const COPY = {
  en: {
    presets: "Templates",
    surface: "Surface base",
    accent: "Primary accent",
    customHex: "Custom hex",
    radius: "Border radius",
    density: "Spacing & density",
    font: "Typography",
    mode: "Preview mode",
    reset: "Reset",
    contrastPass: "WCAG AA",
    contrastLow: "Low contrast",
    copy: "Copy",
    copied: "Copied",
    shareUrl: "Copy share link",
    shareCopied: "Link copied",
    cliHint: "Apply this template directly into any project with @usalyt/cli:",
    cssHint: "Or paste into your Tailwind v4 stylesheet (usalyt-theme.css):",
    tabs: {
      report: "Audit report",
      auth: "Auth & forms",
      finding: "Finding card",
      primitives: "Primitives",
    },
    exportTabs: {
      cli: "CLI preset",
      css: "Theme CSS",
    },
  },
  es: {
    presets: "Plantillas",
    surface: "Superficie base",
    accent: "Acento primario",
    customHex: "Hex personalizado",
    radius: "Radio de borde",
    density: "Espaciado y densidad",
    font: "Tipografía",
    mode: "Modo de vista",
    reset: "Restablecer",
    contrastPass: "WCAG AA",
    contrastLow: "Contraste bajo",
    copy: "Copiar",
    copied: "Copiado",
    shareUrl: "Copiar enlace",
    shareCopied: "Enlace copiado",
    cliHint: "Aplica esta plantilla directo en cualquier proyecto con @usalyt/cli:",
    cssHint: "O pega este bloque en tu hoja Tailwind v4 (usalyt-theme.css):",
    tabs: {
      report: "Reporte",
      auth: "Auth y formularios",
      finding: "Hallazgo",
      primitives: "Primitivas",
    },
    exportTabs: {
      cli: "Preset CLI",
      css: "CSS del tema",
    },
  },
} as const;

export function ThemeCustomizer({ lang = "en" }: ThemeCustomizerProps) {
  const t = COPY[lang];
  const [config, setConfig] = React.useState<ThemePresetConfig>(() => ({
    ...DEFAULT_THEME_CONFIG,
  }));
  const [previewMode, setPreviewMode] = React.useState<ThemePolarity>("dark");
  const [customHexInput, setCustomHexInput] = React.useState("#5e6ad2");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [notifyEnabled, setNotifyEnabled] = React.useState(true);

  // Hydrate initial config from URL query params on mount.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const search = window.location.search;
    if (search.length > 1) {
      const decoded = decodeThemePreset(search);
      setConfig(decoded);
      setPreviewMode(decoded.defaultMode);
      if (isValidHexColor(decoded.accent)) {
        setCustomHexInput(decoded.accent);
      }
    }
  }, []);

  // Sync active preset into the browser URL without adding history entries.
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
  const accentInfo = React.useMemo(
    () => resolveAccentTokens(config.accent, previewMode),
    [config.accent, previewMode]
  );
  const presetCode = React.useMemo(() => encodeThemePreset(config), [config]);
  const generatedCss = React.useMemo(() => renderThemeOverrideCss(config), [config]);
  const cliInitCommand = `pnpm dlx @usalyt/cli init --yes --preset "${presetCode}"`;
  const cliApplyCommand = `pnpm dlx @usalyt/cli theme apply --preset "${presetCode}"`;

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 1800);
    } catch {
      // Clipboard unavailable in non-secure context.
    }
  };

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

  const handleCustomHexChange = (raw: string) => {
    setCustomHexInput(raw);
    const candidate = raw.startsWith("#") ? raw : `#${raw}`;
    if (isValidHexColor(candidate)) {
      setConfig((prev) => ({ ...prev, accent: candidate.toLowerCase() }));
    }
  };

  const activePresetId = NAMED_THEME_PRESETS.find(
    (p) => encodeThemePreset(p.config) === presetCode
  )?.id;

  return (
    <div className="not-content w-full space-y-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Control Rail */}
        <aside
          aria-label="Theme configuration controls"
          className="rounded-lg border border-border bg-card p-5 space-y-6 lg:col-span-4 lg:sticky lg:top-20"
        >
          {/* Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {t.presets}
              </span>
              <button
                type="button"
                onClick={() => applyPreset(DEFAULT_THEME_CONFIG)}
                className="inline-flex items-center gap-1 rounded-sm px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{t.reset}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {NAMED_THEME_PRESETS.map((preset) => {
                const isSelected = activePresetId === preset.id;
                const swatch =
                  preset.config.accent in THEME_ACCENTS
                    ? THEME_ACCENTS[preset.config.accent as ThemeAccentId].swatch
                    : preset.config.accent;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset.config)}
                    aria-pressed={isSelected}
                    className={`flex items-center justify-between gap-3 rounded-md border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent text-foreground"
                        : "border-border bg-background/60 text-foreground hover:border-hairline-strong hover:bg-accent/50"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-foreground">
                        {preset.label}
                      </div>
                      <div className="truncate text-[11px] text-muted-foreground">
                        {preset.description}
                      </div>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 rounded-full border border-border"
                      style={{ backgroundColor: swatch }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Surface Base */}
          <div className="space-y-2.5 border-t border-border/60 pt-5">
            <span className="block text-xs font-medium text-muted-foreground">
              {t.surface}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(THEME_BASES) as ThemeBaseId[]).map((baseId) => {
                const spec = THEME_BASES[baseId];
                const isSelected = config.base === baseId;
                return (
                  <button
                    key={baseId}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, base: baseId }))}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent text-foreground"
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border border-border"
                      style={{ backgroundColor: spec[previewMode].surface2 }}
                    />
                    <span>{spec.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Accent */}
          <div className="space-y-3 border-t border-border/60 pt-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {t.accent}
              </span>
              <span
                className={`inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[11px] tabular-nums ${
                  accentInfo.contrast >= 4.5
                    ? "border-pulse-green/40 bg-pulse-green/10 text-pulse-green-foreground"
                    : "border-amber-signal/40 bg-amber-signal/10 text-amber-signal-foreground"
                }`}
              >
                {accentInfo.contrast >= 4.5 ? t.contrastPass : t.contrastLow}{" "}
                {accentInfo.contrast.toFixed(1)}:1
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(THEME_ACCENTS) as ThemeAccentId[]).map((accentId) => {
                const spec = THEME_ACCENTS[accentId];
                const isSelected = config.accent === accentId;
                const modeSwatch = spec[previewMode].primary;
                return (
                  <button
                    key={accentId}
                    type="button"
                    onClick={() => {
                      setConfig((prev) => ({ ...prev, accent: accentId }));
                      setCustomHexInput(modeSwatch);
                    }}
                    aria-pressed={isSelected}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent text-foreground"
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border border-border"
                      style={{ backgroundColor: modeSwatch }}
                    />
                    <span>{spec.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="usalyt-custom-hex" className="text-xs text-muted-foreground shrink-0">
                {t.customHex}
              </label>
              <input
                aria-label="Custom accent color picker"
                type="color"
                value={isValidHexColor(customHexInput) ? customHexInput : "#5e6ad2"}
                onChange={(e) => handleCustomHexChange(e.target.value)}
                className="h-8 w-8 shrink-0 cursor-pointer rounded-md border border-border bg-transparent p-0.5"
              />
              <Input
                id="usalyt-custom-hex"
                inputSize="sm"
                value={customHexInput}
                onChange={(e) => handleCustomHexChange(e.target.value)}
                placeholder="#5e6ad2"
                className="font-mono"
              />
            </div>
          </div>

          {/* Border Radius */}
          <div className="space-y-2.5 border-t border-border/60 pt-5">
            <span className="block text-xs font-medium text-muted-foreground">
              {t.radius}
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {(Object.keys(THEME_RADII) as ThemeRadiusId[]).map((radiusId) => {
                const spec = THEME_RADII[radiusId];
                const isSelected = config.radius === radiusId;
                return (
                  <button
                    key={radiusId}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, radius: radiusId }))}
                    aria-pressed={isSelected}
                    className={`rounded-md border px-2 py-2 text-center font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent text-foreground font-semibold"
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {spec.basePx}px
                  </button>
                );
              })}
            </div>
          </div>

          {/* Spacing & Density */}
          <div className="space-y-2.5 border-t border-border/60 pt-5">
            <span className="block text-xs font-medium text-muted-foreground">
              {t.density}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(THEME_DENSITIES) as ThemeDensityId[]).map((densityId) => {
                const spec = THEME_DENSITIES[densityId];
                const isSelected = config.density === densityId;
                return (
                  <button
                    key={densityId}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, density: densityId }))}
                    aria-pressed={isSelected}
                    className={`rounded-md border px-2.5 py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-accent text-foreground"
                        : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div>{densityId.charAt(0).toUpperCase() + densityId.slice(1)}</div>
                    <div className="font-mono text-[10px] text-muted-foreground tabular-nums">
                      {spec.percent}%
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Typography & Preview Mode */}
          <div className="grid grid-cols-1 gap-4 border-t border-border/60 pt-5 sm:grid-cols-2 lg:grid-cols-1">
            <div className="space-y-2">
              <label htmlFor="usalyt-font-select" className="block text-xs font-medium text-muted-foreground">
                {t.font}
              </label>
              <select
                id="usalyt-font-select"
                value={config.font}
                onChange={(e) =>
                  setConfig((prev) => ({ ...prev, font: e.target.value as ThemeFontId }))
                }
                className="w-full rounded-md border border-input bg-field px-3 py-2 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {(Object.keys(THEME_FONTS) as ThemeFontId[]).map((fontId) => (
                  <option key={fontId} value={fontId} className="bg-popover text-popover-foreground">
                    {THEME_FONTS[fontId].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-muted-foreground">
                {t.mode}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(["dark", "light"] as const).map((mode) => {
                  const isSelected = previewMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setPreviewMode(mode);
                        setConfig((prev) => ({ ...prev, defaultMode: mode }));
                      }}
                      aria-pressed={isSelected}
                      className={`inline-flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? "border-primary bg-accent text-foreground"
                          : "border-border bg-background/60 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {mode === "dark" ? (
                        <Moon className="h-3.5 w-3.5" />
                      ) : (
                        <Sun className="h-3.5 w-3.5" />
                      )}
                      <span className="capitalize">{mode}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Live Preview & Export Stage */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Scoped Live Preview Surface */}
          <section
            aria-label="Live theme preview"
            data-theme={previewMode}
            style={scopedVars as React.CSSProperties}
            className={`${
              previewMode === "dark" ? "dark" : ""
            } overflow-hidden rounded-lg border border-border bg-background text-foreground transition-colors duration-150`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="text-sm font-semibold text-foreground">
                  Live preview
                </span>
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {presetCode}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  handleCopy(
                    "share",
                    typeof window !== "undefined" ? window.location.href : ""
                  )
                }
                className="gap-1.5 text-xs"
              >
                {copiedKey === "share" ? (
                  <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" />
                )}
                <span>{copiedKey === "share" ? t.shareCopied : t.shareUrl}</span>
              </Button>
            </div>

            <div className="p-6" style={{ fontFamily: "var(--font-sans)" }}>
              <Tabs defaultValue="report">
                <TabsList>
                  <TabsTrigger value="report">{t.tabs.report}</TabsTrigger>
                  <TabsTrigger value="auth">{t.tabs.auth}</TabsTrigger>
                  <TabsTrigger value="finding">{t.tabs.finding}</TabsTrigger>
                  <TabsTrigger value="primitives">{t.tabs.primitives}</TabsTrigger>
                </TabsList>

                <TabsContent value="report" className="space-y-6">
                  <StatsCardGrid stats={SAMPLE_STATS} columns={3} />
                  <EvaluationSummaryReport
                    title="Checkout Flow Usability Audit"
                    projectName="E-Commerce Web Portal"
                    overallScore={78}
                    criticalCount={4}
                    mediumCount={6}
                    goodCount={12}
                    heuristics={SAMPLE_HEURISTICS}
                  />
                </TabsContent>

                <TabsContent value="auth">
                  <div className="mx-auto max-w-md py-4">
                    <AuthForm />
                  </div>
                </TabsContent>

                <TabsContent value="finding">
                  <div className="mx-auto max-w-lg py-4">
                    <HeuristicFindingCard finding={SAMPLE_FINDING} />
                  </div>
                </TabsContent>

                <TabsContent value="primitives" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Interactive controls</CardTitle>
                      <CardDescription>
                        Density ({THEME_DENSITIES[config.density].percent}%), radius (
                        {THEME_RADII[config.radius].basePx}px), and accent tokens apply live.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <Button>Primary action</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="destructive">Destructive</Button>
                        <Button variant="pill">Inverse pill</Button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="preview-workspace">Workspace name</Label>
                          <Input id="preview-workspace" defaultValue="Usalyt Design System" />
                        </div>
                        <div className="flex items-center justify-between rounded-md border border-border bg-secondary/40 px-4 py-3">
                          <div className="space-y-0.5">
                            <div className="text-sm font-medium text-foreground">
                              Strict contrast guard
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Enforce WCAG AA across presets
                            </div>
                          </div>
                          <Switch
                            checked={notifyEnabled}
                            onCheckedChange={setNotifyEnabled}
                            aria-label="Strict contrast guard"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Alert variant="success">
                          <AlertTitle>Theme verified</AlertTitle>
                          <AlertDescription>
                            All semantic surfaces and focus rings pass contrast checks.
                          </AlertDescription>
                        </Alert>
                        <Alert variant="warning">
                          <AlertTitle>Custom token active</AlertTitle>
                          <AlertDescription>
                            Export via CLI or copy the generated CSS block below.
                          </AlertDescription>
                        </Alert>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </section>

          {/* Export Drawer (CLI + CSS) */}
          <section className="rounded-lg border border-border bg-card p-6 space-y-4">
            <Tabs defaultValue="cli">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TabsList>
                  <TabsTrigger value="cli" className="gap-1.5">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>{t.exportTabs.cli}</span>
                  </TabsTrigger>
                  <TabsTrigger value="css" className="gap-1.5">
                    <Code2 className="h-3.5 w-3.5" />
                    <span>{t.exportTabs.css}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="cli" className="space-y-4">
                <p className="m-0 text-xs text-muted-foreground">{t.cliHint}</p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-4 py-3 font-mono text-xs">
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
                      <span>{copiedKey === "cli-init" ? t.copied : t.copy}</span>
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-4 py-3 font-mono text-xs">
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
                      <span>{copiedKey === "cli-apply" ? t.copied : t.copy}</span>
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="css" className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="m-0 text-xs text-muted-foreground">{t.cssHint}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy("css", generatedCss)}
                    className="h-8 gap-1.5 text-xs"
                  >
                    {copiedKey === "css" ? (
                      <Check className="h-3.5 w-3.5 text-pulse-green-foreground" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedKey === "css" ? t.copied : t.copy}</span>
                  </Button>
                </div>
                <pre className="m-0 max-h-80 overflow-auto rounded-md border border-border bg-background p-4 font-mono text-xs leading-relaxed text-foreground">
                  <code>{generatedCss}</code>
                </pre>
              </TabsContent>
            </Tabs>
          </section>
        </div>
      </div>
    </div>
  );
}
