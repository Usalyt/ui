import assert from "node:assert/strict";
import test from "node:test";
import {
  applyThemePresetToCss,
  buildScopedThemeVars,
  contrastRatioHex,
  decodeThemePreset,
  DEFAULT_THEME_CONFIG,
  encodeThemePreset,
  NAMED_THEME_PRESETS,
  renderThemeOverrideCss,
  resolveAccentTokens,
  THEME_ACCENTS,
  THEME_BASES,
  type ThemeAccentId,
  type ThemeBaseId,
} from "../src/theme-presets.ts";

test("every built-in accent meets >= 4.5:1 WCAG AA contrast in both dark and light modes", () => {
  for (const accentId of Object.keys(THEME_ACCENTS) as ThemeAccentId[]) {
    for (const mode of ["dark", "light"] as const) {
      const resolved = resolveAccentTokens(accentId, mode);
      assert.ok(
        resolved.contrast >= 4.5,
        `accent "${accentId}" [${mode}] contrast ${resolved.contrast.toFixed(2)}:1 < 4.5:1`
      );
    }
  }
});

test("every base surface palette holds >= 4.5:1 body and muted ink contrast in both modes", () => {
  for (const baseId of Object.keys(THEME_BASES) as ThemeBaseId[]) {
    for (const mode of ["dark", "light"] as const) {
      const vars = buildScopedThemeVars(
        { ...DEFAULT_THEME_CONFIG, base: baseId },
        mode
      );
      const bodyRatio = contrastRatioHex(
        vars["--color-foreground"],
        vars["--color-background"]
      );
      const mutedRatio = contrastRatioHex(
        vars["--color-muted-foreground"],
        vars["--color-card"]
      );
      assert.ok(
        bodyRatio >= 12,
        `base "${baseId}" [${mode}] body contrast ${bodyRatio.toFixed(2)}:1`
      );
      assert.ok(
        mutedRatio >= 4.5,
        `base "${baseId}" [${mode}] muted contrast ${mutedRatio.toFixed(2)}:1 < 4.5:1`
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
  assert.deepEqual(
    decodeThemePreset(`https://usalyt.dev/themes?${encoded}`),
    custom
  );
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
