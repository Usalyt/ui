import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  applyThemePresetToCss,
  buildScopedThemeVars,
  contrastRatio,
  contrastRatioHex,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  DEFAULT_THEME_PRESET,
  encodeThemePreset,
  isDefaultThemeConfig,
  NAMED_THEME_PRESETS,
  renderThemeOverrideCss,
  resolveAccentTokens,
  resolveThemePreset,
  THEME_ACCENTS,
  THEME_BASES,
  THEME_BORDER_STYLES,
  THEME_DISPLAY_FONTS,
  THEME_MOTIONS,
  THEME_RADII,
  THEME_SURFACE_PATTERNS,
  type ThemeAccentId,
  type ThemeBaseId,
  type ThemePresetConfig,
} from "../src/theme-presets.ts";
import { packageRoot } from "./helpers.ts";

test("every built-in accent meets >= 4.5:1 WCAG AA contrast in both dark and light modes", () => {
  for (const accentId of Object.keys(THEME_ACCENTS) as ThemeAccentId[]) {
    for (const mode of ["dark", "light"] as const) {
      const resolved = resolveAccentTokens(accentId, mode);
      assert.ok(
        resolved.contrast >= 4.5,
        `accent "${accentId}" [${mode}] contrast ${resolved.contrast.toFixed(2)}:1 < 4.5:1`,
      );
    }
  }
});

test("every base surface palette holds >= 4.5:1 body and muted ink contrast in both modes", () => {
  for (const baseId of Object.keys(THEME_BASES) as ThemeBaseId[]) {
    for (const mode of ["dark", "light"] as const) {
      const vars = buildScopedThemeVars({ ...DEFAULT_THEME_CONFIG, base: baseId }, mode);
      const bodyRatio = contrastRatioHex(vars["--color-foreground"], vars["--color-background"]);
      const mutedRatio = contrastRatioHex(vars["--color-muted-foreground"], vars["--color-card"]);
      assert.ok(
        bodyRatio >= 12,
        `base "${baseId}" [${mode}] body contrast ${bodyRatio.toFixed(2)}:1`,
      );
      assert.ok(
        mutedRatio >= 4.5,
        `base "${baseId}" [${mode}] muted contrast ${mutedRatio.toFixed(2)}:1 < 4.5:1`,
      );
    }
  }
});

test("encodeThemePreset and decodeThemePreset round-trip named presets, custom hex, and URLs", () => {
  for (const preset of NAMED_THEME_PRESETS) {
    assert.equal(encodeThemePreset(preset.config), preset.id);
    assert.deepEqual(decodeThemePreset(preset.id), preset.config);
  }

  const custom = {
    base: "slate" as const,
    accent: "#7c3aed",
    radius: "lg" as const,
    density: "compact" as const,
    font: "geist" as const,
    defaultMode: "light" as const,
  };
  const encoded = encodeThemePreset(custom);
  assert.deepEqual(decodeThemePreset(encoded), custom);
  assert.deepEqual(decodeThemePreset(`https://usalyt.dev/themes?${encoded}`), custom);
});

test("applyThemePresetToCss returns clean base CSS for default config and is idempotent for presets", () => {
  const baseCss = "@theme { --color-primary: #5e6ad2; }\n";
  assert.equal(applyThemePresetToCss(baseCss, DEFAULT_THEME_CONFIG), baseCss);

  const dense = NAMED_THEME_PRESETS.find((p) => p.id === "console-dense")!.config;
  const once = applyThemePresetToCss(baseCss, dense);
  const twice = applyThemePresetToCss(once, dense);
  assert.equal(once, twice);
  assert.match(once, /--spacing:\s*0\.225rem;/);
  assert.match(once, /--radius:\s*4px;/);
  assert.match(renderThemeOverrideCss(dense), /Usalyt Theme Preset: console-dense/);
});

test("semantic color overrides round-trip through preset encoding and hold >= 4.5:1 ink contrast", () => {
  const custom = {
    ...DEFAULT_THEME_CONFIG,
    semantic: {
      success: "#059669",
      warning: "#ea580c",
      danger: "#e11d48",
      info: "#0284c7",
    },
  };
  const encoded = encodeThemePreset(custom);
  assert.deepEqual(decodeThemePreset(encoded), custom);
  assert.deepEqual(decodeThemePreset("rams"), DEFAULT_THEME_CONFIG);

  for (const mode of ["light", "dark"] as const) {
    const vars = buildScopedThemeVars(custom, mode);
    const canvas = vars["--color-background"];
    assert.ok(contrastRatioHex(vars["--color-pulse-green-foreground"], canvas) >= 4.5);
    assert.ok(contrastRatioHex(vars["--color-amber-signal-foreground"], canvas) >= 4.5);
    assert.ok(contrastRatioHex(vars["--color-coral-red-foreground"], canvas) >= 4.5);
    assert.ok(contrastRatioHex(vars["--color-signal-teal-foreground"], canvas) >= 4.5);
  }
});

test("preserves default preset, lg radius, legacy aliases, and existing preset CSS backward compatibility", () => {
  assert.equal(DEFAULT_THEME_PRESET, "graphite");
  assert.equal(DEFAULT_THEME_CONFIG.base, "graphite");
  assert.equal(THEME_RADII.lg.basePx, 12);
  assert.equal(THEME_RADII.lg.scale.md, "12px");

  assert.deepEqual(decodeThemePreset("rams"), DEFAULT_THEME_CONFIG);
  assert.deepEqual(decodeThemePreset("rams-dark"), {
    ...DEFAULT_THEME_CONFIG,
    defaultMode: "dark",
  });

  // Default axis values behave identically to omitting them
  const explicitDefaults: ThemePresetConfig = {
    ...DEFAULT_THEME_CONFIG,
    displayFont: "inherit",
    borderStyle: "hairline",
    surfacePattern: "none",
    motion: "tactile",
  };
  assert.equal(isDefaultThemeConfig(explicitDefaults), true);
  assert.equal(encodeThemePreset(explicitDefaults), "graphite");
  assert.equal(
    applyThemePresetToCss("@theme { --color-primary: #c83e0b; }\n", explicitDefaults),
    "@theme { --color-primary: #c83e0b; }\n",
  );

  // Existing presets do not emit extended-axis CSS vars when those axes are at defaults
  const linearVars = buildScopedThemeVars(
    NAMED_THEME_PRESETS.find((preset) => preset.id === "linear")!.config,
    "dark",
  );
  assert.equal("--font-display-dot" in linearVars, false);
  assert.equal("--usalyt-border-style" in linearVars, false);
  assert.equal("--usalyt-surface-pattern" in linearVars, false);
  assert.equal("--transition-duration-enter" in linearVars, false);
});

test("nothing base palette, nothing-red accent, and nothing named preset meet specs and WCAG AA contrast", () => {
  assert.ok("nothing" in THEME_BASES);
  assert.equal(THEME_BASES.nothing.dark.canvas.toLowerCase(), "#000000");
  assert.equal(THEME_BASES.nothing.dark.surface1.toLowerCase(), "#0d0d0d");
  assert.equal(THEME_BASES.nothing.dark.surface2.toLowerCase(), "#161616");
  assert.equal(THEME_BASES.nothing.light.canvas.toLowerCase(), "#ffffff");
  assert.equal(THEME_BASES.nothing.light.surface1.toLowerCase(), "#f7f7f7");
  assert.equal(THEME_BASES.nothing.light.surface2.toLowerCase(), "#efefef");

  assert.ok("nothing-red" in THEME_ACCENTS);
  assert.equal(THEME_ACCENTS["nothing-red"].light.primary.toLowerCase(), "#d71921");
  assert.equal(THEME_ACCENTS["nothing-red"].dark.primary.toLowerCase(), "#ff3030");
  assert.ok(resolveAccentTokens("nothing-red", "light").contrast >= 4.5);
  assert.ok(resolveAccentTokens("nothing-red", "dark").contrast >= 4.5);

  const nothingPreset = NAMED_THEME_PRESETS.find((preset) => preset.id === "nothing");
  assert.ok(nothingPreset);
  assert.equal(nothingPreset.label, "Nothing");
  assert.deepEqual(nothingPreset.config, {
    base: "nothing",
    accent: "nothing-red",
    radius: "md",
    density: "default",
    font: "inter",
    defaultMode: "dark",
    displayFont: "doto",
    borderStyle: "stark",
    surfacePattern: "dots",
    motion: "crisp",
  });

  assert.equal(encodeThemePreset(nothingPreset.config), "nothing");
  assert.deepEqual(decodeThemePreset("nothing"), nothingPreset.config);

  const darkVars = buildScopedThemeVars(nothingPreset.config, "dark");
  assert.equal(darkVars["--color-background"], "#000000");
  assert.equal(darkVars["--color-primary"], "#ff3030");
  assert.equal(darkVars["--font-display-dot"], '"Doto", var(--font-mono)');
  assert.equal(darkVars["--usalyt-surface-pattern"], "dots");
  assert.equal(darkVars["--usalyt-border-style"], "stark");
  assert.equal(darkVars["--shadow-sm"], "none");
  assert.ok(darkVars["--transition-duration-enter"]);
  assert.ok(darkVars["--transition-duration-exit"]);
  assert.ok(darkVars["--ease-out-expo"]);
});

test("extended orthogonal axes round-trip in URLs and emit clean CSS overrides", () => {
  assert.deepEqual(Object.keys(THEME_DISPLAY_FONTS), ["inherit", "doto"]);
  assert.deepEqual(Object.keys(THEME_BORDER_STYLES), ["hairline", "crisp", "stark"]);
  assert.deepEqual(Object.keys(THEME_SURFACE_PATTERNS), ["none", "dots", "hatch", "grid"]);
  assert.deepEqual(Object.keys(THEME_MOTIONS), ["tactile", "crisp", "minimal", "none"]);

  const customAxes: ThemePresetConfig = {
    ...DEFAULT_THEME_CONFIG,
    displayFont: "doto",
    borderStyle: "crisp",
    surfacePattern: "grid",
    motion: "none",
  };
  assert.equal(isDefaultThemeConfig(customAxes), false);

  const encoded = encodeThemePreset(customAxes);
  assert.match(encoded, /displayFont=doto/);
  assert.match(encoded, /borderStyle=crisp/);
  assert.match(encoded, /surfacePattern=grid/);
  assert.match(encoded, /motion=none/);
  assert.doesNotMatch(encoded, /base=graphite/);
  assert.deepEqual(decodeThemePreset(encoded), customAxes);
  assert.deepEqual(decodeThemePreset(`https://usalyt.dev/themes?${encoded}`), customAxes);

  // Overriding one axis of a named preset does not collapse back to the named preset ID
  const nothingNoMotion: ThemePresetConfig = {
    ...NAMED_THEME_PRESETS.find((preset) => preset.id === "nothing")!.config,
    motion: "none",
  };
  const modifiedEncoded = encodeThemePreset(nothingNoMotion);
  assert.notEqual(modifiedEncoded, "nothing");
  assert.deepEqual(decodeThemePreset(modifiedEncoded), nothingNoMotion);

  // CSS output checks for motion: "none" and other axes
  const noneVars = buildScopedThemeVars(customAxes, "light");
  assert.equal(noneVars["--font-display-dot"], '"Doto", var(--font-mono)');
  assert.equal(noneVars["--usalyt-border-style"], "crisp");
  assert.equal(noneVars["--usalyt-surface-pattern"], "grid");
  assert.equal(noneVars["--transition-duration-enter"], "0ms");
  assert.equal(noneVars["--transition-duration-exit"], "0ms");
  assert.equal(noneVars["--duration-instant"], "0ms");
  assert.equal(noneVars["--duration-fast"], "0ms");
  assert.equal(noneVars["--duration-normal"], "0ms");
  assert.equal(noneVars["--duration-slow"], "0ms");
  assert.equal(noneVars["--ease-out-expo"], "linear");
  assert.equal(noneVars["--ease-mechanical"], "linear");
  assert.equal(noneVars["--ease-snappy"], "linear");

  const crispVars = buildScopedThemeVars({ ...DEFAULT_THEME_CONFIG, motion: "crisp" }, "dark");
  assert.equal(crispVars["--duration-instant"], "50ms");
  assert.equal(crispVars["--duration-fast"], "100ms");
  assert.equal(crispVars["--duration-normal"], "160ms");
  assert.equal(crispVars["--duration-slow"], "240ms");
  assert.ok(crispVars["--ease-mechanical"]);
  assert.ok(crispVars["--ease-snappy"]);

  const baseCss = "@theme { --color-primary: #c83e0b; }\n";
  const applied = applyThemePresetToCss(baseCss, customAxes);
  assert.match(applied, /--font-display-dot:\s*"Doto", var\(--font-mono\);/);
  assert.match(applied, /--usalyt-surface-pattern:\s*grid;/);
  assert.match(applied, /--transition-duration-enter:\s*0ms;/);
  assert.match(applied, /--transition-duration-exit:\s*0ms;/);
  assert.equal(applyThemePresetToCss(applied, customAxes), applied);

  // Resetting an axis back to default from ?preset=nothing omits default from canonical output
  const resetAxis = decodeThemePreset("?preset=nothing&displayFont=inherit&surfacePattern=none");
  assert.equal(resetAxis.displayFont, undefined);
  assert.equal(resetAxis.surfacePattern, undefined);
  assert.equal(resetAxis.borderStyle, "stark");
  assert.equal(resetAxis.motion, "crisp");
});

test("resolveThemePreset and public contrastRatio helper work for strings, partials, and hex colors", () => {
  assert.deepEqual(resolveThemePreset(), DEFAULT_THEME_CONFIG);
  assert.deepEqual(
    resolveThemePreset("nothing"),
    NAMED_THEME_PRESETS.find((preset) => preset.id === "nothing")!.config,
  );
  assert.deepEqual(resolveThemePreset("https://usalyt.dev/themes?base=nothing&motion=minimal"), {
    ...DEFAULT_THEME_CONFIG,
    base: "nothing",
    motion: "minimal",
  });
  assert.deepEqual(resolveThemePreset({ base: "nothing", accent: "nothing-red", motion: "none" }), {
    ...DEFAULT_THEME_CONFIG,
    base: "nothing",
    accent: "nothing-red",
    motion: "none",
  });

  assert.equal(Math.round(contrastRatio("#000000", "#ffffff")), 21);
  assert.equal(Math.round(contrastRatio("#fff", "#000")), 21);
  assert.equal(contrastRatio("#d71921", "#ffffff"), contrastRatioHex("#d71921", "#ffffff"));
  assert.ok(contrastRatio("#d71921", "#ffffff") >= 4.5);
  assert.ok(contrastRatio("#ff3030", "#000000") >= 4.5);
});

test("prototype keys like constructor, toString, and __proto__ fall back safely without throwing", () => {
  for (const protoKey of ["constructor", "toString", "__proto__", "valueOf", "hasOwnProperty"]) {
    const query = [
      `base=${protoKey}`,
      `accent=${protoKey}`,
      `radius=${protoKey}`,
      `density=${protoKey}`,
      `font=${protoKey}`,
      `displayFont=${protoKey}`,
      `borderStyle=${protoKey}`,
      `surfacePattern=${protoKey}`,
      `motion=${protoKey}`,
    ].join("&");

    const decoded = decodeThemePreset(`?${query}`);
    assert.deepEqual(decoded, DEFAULT_THEME_CONFIG);

    const partial = {
      base: protoKey,
      accent: protoKey,
      radius: protoKey,
      density: protoKey,
      font: protoKey,
      displayFont: protoKey,
      borderStyle: protoKey,
      surfacePattern: protoKey,
      motion: protoKey,
    } as unknown as ThemePresetConfig;

    const resolved = resolveThemePreset(partial);
    assert.deepEqual(resolved, DEFAULT_THEME_CONFIG);

    const accentTokens = resolveAccentTokens(protoKey, "dark");
    assert.equal(accentTokens.primary, "#c83e0b");

    // Passing unvalidated prototype keys straight to buildScopedThemeVars must also not throw
    const vars = buildScopedThemeVars(partial, "dark");
    assert.equal(vars["--color-background"], THEME_BASES.graphite.dark.canvas);
    assert.equal(vars["--radius"], "6px");
    assert.equal(vars["--spacing"], "0.25rem");
    assert.equal("--transition-duration-enter" in vars, false);
  }
});

test("compiled @usalyt/registry/theme-presets export is importable by plain Node ESM with .d.ts declarations", () => {
  const dtsPath = path.join(packageRoot, "dist", "theme-presets.d.ts");
  assert.equal(fs.existsSync(dtsPath), true, `missing declaration file: ${dtsPath}`);
  const dtsContent = fs.readFileSync(dtsPath, "utf8");
  assert.match(dtsContent, /export declare function resolveThemePreset/);
  assert.match(dtsContent, /export declare function contrastRatio/);

  const probeScript = [
    "import {",
    "  DEFAULT_THEME_PRESET,",
    "  NAMED_THEME_PRESETS,",
    "  applyThemePresetToCss,",
    "  contrastRatio,",
    "  resolveThemePreset,",
    '} from "@usalyt/registry/theme-presets";',
    'if (DEFAULT_THEME_PRESET !== "graphite") throw new Error("bad default");',
    'if (!NAMED_THEME_PRESETS.some((p) => p.id === "nothing")) throw new Error("missing nothing");',
    'const resolved = resolveThemePreset("nothing");',
    'const css = applyThemePresetToCss("@theme {}\\n", resolved);',
    'if (!css.includes("--font-display-dot")) throw new Error("missing display font");',
    'if (contrastRatio("#ffffff", "#000000") < 20.9) throw new Error("bad contrast");',
    'console.log("ESM_OK");',
  ].join("\n");

  const run = spawnSync(process.execPath, ["--input-type=module", "-e", probeScript], {
    cwd: packageRoot,
    encoding: "utf8",
  });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /ESM_OK/);
});
