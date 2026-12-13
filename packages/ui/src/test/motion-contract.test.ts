import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = path.dirname(fileURLToPath(import.meta.url));
const themeCssPath = path.resolve(here, "../../styles/theme.css");
const motionCssPath = path.resolve(here, "../../styles/motion.css");
const inputOtpPath = path.resolve(here, "../components/input-otp/input-otp.tsx");

const themeCss = readFileSync(themeCssPath, "utf8");
const inputOtpSource = readFileSync(inputOtpPath, "utf8");

type VarMap = Record<string, string>;

function collectVars(css: string): VarMap {
  const vars: VarMap = {};
  const re = /--([a-z0-9-]+)\s*:\s*([^;]+);/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(css))) {
    if (!(match[1] in vars)) vars[match[1]] = match[2].trim();
  }
  return vars;
}

function extractBraceBlock(css: string, startIndex: number): string {
  const openBrace = css.indexOf("{", startIndex);
  if (openBrace === -1) return "";
  let depth = 0;
  for (let i = openBrace; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) return css.slice(openBrace + 1, i);
    }
  }
  return "";
}

function extractThemeBlocks(css: string): string {
  const blocks: string[] = [];
  const re = /@theme(?:\s+static)?\s*\{/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(css))) {
    blocks.push(extractBraceBlock(css, match.index));
  }
  return blocks.join("\n");
}

function extractReducedMotionBlocks(css: string): string {
  const blocks: string[] = [];
  const re = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(css))) {
    blocks.push(extractBraceBlock(css, match.index));
  }
  return blocks.join("\n");
}

describe("Core CSS motion layer (theme.css)", () => {
  const themeBlockCss = extractThemeBlocks(themeCss);
  const themeVars = collectVars(themeBlockCss);
  const reducedMotionCss = extractReducedMotionBlocks(themeCss);
  const reducedVars = collectVars(reducedMotionCss);

  it("declares the motion layer with @theme static so unused tokens and keyframes survive compiled CSS builds", () => {
    expect(themeCss).toMatch(/@theme\s+static\s*\{[\s\S]*--duration-instant:\s*80ms;/);
  });

  it("declares semantic easing curves and duration tokens inside @theme", () => {
    expect(themeVars["ease-out-expo"]).toBe("cubic-bezier(0.22, 1, 0.36, 1)");
    expect(themeVars["ease-mechanical"]).toBe("cubic-bezier(0.2, 0.8, 0.2, 1)");
    expect(themeVars["ease-snappy"]).toBe("cubic-bezier(0.25, 1, 0.5, 1)");

    expect(themeVars["transition-duration-enter"]).toBe("160ms");
    expect(themeVars["transition-duration-exit"]).toBe("120ms");
    expect(themeVars["duration-instant"]).toBe("80ms");
    expect(themeVars["duration-fast"]).toBe("150ms");
    expect(themeVars["duration-normal"]).toBe("220ms");
    expect(themeVars["duration-slow"]).toBe("350ms");
  });

  it("defines @keyframes caret-blink and --animate-caret-blink inside @theme for InputOTP", () => {
    expect(themeVars["animate-caret-blink"]).toBe("caret-blink 1s step-end infinite");
    expect(themeBlockCss).toMatch(/@keyframes\s+caret-blink\s*\{/);
    expect(inputOtpSource).toContain("animate-caret-blink");
  });

  it("defines industrial keyframes and --animate-* utilities inside @theme", () => {
    for (const name of ["led-pulse", "dot-ripple", "dot-wave", "shimmer-scan"] as const) {
      expect(
        themeVars[`animate-${name}`],
        `--animate-${name} must be declared in theme.css @theme`,
      ).toBeTruthy();
      expect(
        themeVars[`animate-${name}`],
        `--animate-${name} must reference @keyframes ${name}`,
      ).toContain(name);
      expect(themeBlockCss, `@keyframes ${name} must be declared inside theme.css @theme`).toMatch(
        new RegExp(`@keyframes\\s+${name}\\s*\\{`),
      );
    }
  });

  it("overrides all motion duration tokens and continuous animations under prefers-reduced-motion: reduce", () => {
    expect(reducedMotionCss.length).toBeGreaterThan(0);

    for (const token of [
      "transition-duration-enter",
      "transition-duration-exit",
      "duration-instant",
      "duration-fast",
      "duration-normal",
      "duration-slow",
    ] as const) {
      expect(
        reducedVars[token],
        `--${token} must be zeroed under @media (prefers-reduced-motion: reduce)`,
      ).toBe("0ms");
    }

    for (const token of [
      "animate-caret-blink",
      "animate-led-pulse",
      "animate-dot-ripple",
      "animate-dot-wave",
      "animate-shimmer-scan",
    ] as const) {
      expect(
        reducedVars[token],
        `--${token} must be disabled under @media (prefers-reduced-motion: reduce)`,
      ).toBe("none");
    }

    expect(reducedMotionCss).toContain("animation-duration: 0.01ms !important");
    expect(reducedMotionCss).toContain("transition-duration: 0.01ms !important");
  });
});

describe("Opt-in companion motion stylesheet (styles/motion.css)", () => {
  it("exists at packages/ui/styles/motion.css", () => {
    expect(existsSync(motionCssPath)).toBe(true);
  });

  it("exposes all required ergonomic motion utility classes with semantic tokens only", () => {
    const motionCss = readFileSync(motionCssPath, "utf8");

    for (const className of [
      ".usalyt-tactile-press",
      ".usalyt-shimmer-scan",
      ".usalyt-led-pulse",
      ".usalyt-dot-ripple",
      ".usalyt-dot-wave",
      ".usalyt-sheet-slide",
    ] as const) {
      expect(motionCss, `${className} must be defined in styles/motion.css`).toContain(className);
    }

    // Never hardcode raw hex colors in motion utilities
    expect(motionCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
  });

  it("guards all motion utility classes under prefers-reduced-motion: reduce", () => {
    const motionCss = readFileSync(motionCssPath, "utf8");
    const reducedCss = extractReducedMotionBlocks(motionCss);
    expect(reducedCss.length).toBeGreaterThan(0);

    for (const className of [
      ".usalyt-tactile-press",
      ".usalyt-shimmer-scan",
      ".usalyt-led-pulse",
      ".usalyt-dot-ripple",
      ".usalyt-dot-wave",
      ".usalyt-sheet-slide",
    ] as const) {
      expect(
        reducedCss,
        `${className} must be handled inside @media (prefers-reduced-motion: reduce)`,
      ).toContain(className);
    }
  });
});
