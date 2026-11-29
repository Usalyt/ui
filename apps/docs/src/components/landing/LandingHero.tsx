import * as React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  THEME_BASES,
  THEME_DENSITIES,
  THEME_RADII,
  resolveAccentTokens,
  type ThemePolarity,
  type ThemePresetConfig,
} from "../../../../../packages/registry/src/theme-presets";
import { ExplodedStackSchematic } from "./HeroGeometry";

interface LandingHeroProps {
  activeConfig: ThemePresetConfig;
  activePresetLabel: string;
  previewMode: ThemePolarity;
  sitePolarity: ThemePolarity;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Minimal functionalist hero grounded in Dieter Rams's "Less, but better":
 * matte architectural surfaces (zero gradients or decorative blur), zero
 * scroll-linked positioning effects, generous whitespace, one clear primary
 * action, and a single interactive S7-inspired isometric stack focal object.
 */
export function LandingHero({
  activeConfig,
  activePresetLabel,
  previewMode,
  sitePolarity,
}: LandingHeroProps) {
  const prefersReduced = useReducedMotion();

  const accent = React.useMemo(
    () => resolveAccentTokens(activeConfig.accent, sitePolarity),
    [activeConfig.accent, sitePolarity]
  );

  const previewAccent = React.useMemo(
    () => resolveAccentTokens(activeConfig.accent, previewMode),
    [activeConfig.accent, previewMode]
  );

  const previewSurface = (THEME_BASES[activeConfig.base] ?? THEME_BASES.graphite)[
    previewMode
  ];
  const radiusSpec = THEME_RADII[activeConfig.radius] ?? THEME_RADII.md;
  const densitySpec = THEME_DENSITIES[activeConfig.density] ?? THEME_DENSITIES.default;
  const aaRatio = previewAccent.contrast.toFixed(1);

  const heroAccentVars = React.useMemo(
    () =>
      ({
        "--color-primary": accent.primary,
        "--color-primary-hover": accent.primaryHover,
        "--color-primary-foreground": accent.primaryForeground,
        "--color-ring": accent.primaryFocus,
      }) as React.CSSProperties,
    [accent]
  );

  return (
    <section
      style={heroAccentVars}
      className="relative grid grid-cols-1 items-center gap-10 border-b border-border pt-4 pb-10 sm:pt-6 sm:pb-12 lg:grid-cols-12 lg:gap-12"
    >
      {/* Left Zone: Monumental typography, concise copy, single primary CTA */}
      <div className="flex flex-col gap-7 lg:col-span-6">
        <div className="flex flex-col gap-5">
          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, ease: EASE_OUT }}
            className="m-0 max-w-[14ch] text-[clamp(2.75rem,5.4vw,4.85rem)] font-semibold leading-[0.96] tracking-[-0.042em] text-foreground text-balance"
          >
            Less, but better. React primitives you own.
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, delay: 0.06, ease: EASE_OUT }}
            className="m-0 max-w-[46ch] text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            Accessible Base UI components and Tailwind v4 tokens. Tune surfaces,
            semantic colors, and spacing density live, then own every line.
          </motion.p>
        </div>

        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.44, delay: 0.12, ease: EASE_OUT }}
          className="flex flex-wrap items-center gap-6"
        >
          <motion.a
            href="/themes/"
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.985, y: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="group inline-flex h-12 items-center gap-2.5 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground no-underline shadow-(--shadow-inset-hairline) transition-colors duration-150 hover:bg-primary-hover"
          >
            <span>Open Theme Studio</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </motion.a>

          <a
            href="/getting-started/installation/"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground no-underline transition-colors duration-150 hover:text-primary"
          >
            <span className="border-b border-border pb-0.5 transition-colors duration-150 group-hover:border-primary">
              Installation guide
            </span>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
          </a>
        </motion.div>

        {/* Quiet hairline technical readout — plain typography, zero card clutter */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 font-mono text-xs text-muted-foreground tabular-nums">
          <span className="inline-flex items-center gap-2 text-foreground">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: accent.primary }}
            />
            {activePresetLabel}
          </span>
          <span>
            {previewSurface.canvas.toUpperCase()} /{" "}
            {previewAccent.primary.toUpperCase()}
          </span>
          <span>AA {aaRatio}:1</span>
          <a
            href="/components/button/"
            className="text-foreground no-underline transition-colors duration-150 hover:text-primary"
          >
            76 primitives &amp; blocks ↗
          </a>
        </div>
      </div>

      {/* Right Zone: Single matte architectural plate with exploded isometric stack */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1, ease: EASE_OUT }}
        className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card lg:col-span-6"
      >
        {/* Subtle matte drafting grid & paper grain — strictly flat, zero gradient */}
        <div
          aria-hidden="true"
          className="usalyt-blueprint-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="usalyt-landing-grain pointer-events-none absolute inset-0"
        />

        {/* Flat matte Bauhaus signal disc peeking cleanly from the corner */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: accent.primary }}
          className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full transition-colors duration-300"
        />

        {/* Quiet top label */}
        <div className="relative z-10 flex items-center justify-between px-6 pt-5">
          <span className="text-sm font-medium text-foreground">
            Modular architecture
          </span>
          <span className="sr-only">
            Active preset {activePresetLabel}, contrast {aaRatio} to 1
          </span>
        </div>

        {/* Center interactive S7-inspired 4-layer isometric stack */}
        <div className="relative z-10 flex min-h-[290px] items-center justify-center px-5 py-4 sm:min-h-[330px] sm:px-8">
          <ExplodedStackSchematic className="text-foreground" />
        </div>

        {/* Honest 1px hairline footer strip inside the instrument plate */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-6 py-3.5 font-mono text-xs text-muted-foreground tabular-nums">
          <span>Hover stack to inspect layers</span>
          <span className="text-foreground">
            {radiusSpec.basePx}px radius · {densitySpec.label}
          </span>
        </div>
      </motion.div>
    </section>
  );
}
