import * as React from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import {
  THEME_BASES,
  THEME_DENSITIES,
  THEME_RADII,
  resolveAccentTokens,
  type ThemePolarity,
  type ThemePresetConfig,
} from "../../../../../packages/registry/src/theme-presets";
import {
  BlueprintCrosshair,
  ExplodedStackSchematic,
  HalftoneDotSphere,
  HalftoneTextureBand,
  StarburstFan,
} from "./HeroGeometry";

interface LandingHeroProps {
  activeConfig: ThemePresetConfig;
  activePresetLabel: string;
  previewMode: ThemePolarity;
  sitePolarity: ThemePolarity;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Interlocking Swiss/Bauhaus modular hero powered by Framer Motion (`motion/react`).
 * Combines monumental tight-tracked display typography, a single primary CTA,
 * preset-reactive ambient color blur + Bauhaus geometric disc, frosted glass
 * telemetry panel, interactive 3D halftone dot-sphere, and S7-inspired exploded
 * isometric UI stack.
 */
export function LandingHero({
  activeConfig,
  activePresetLabel,
  previewMode,
  sitePolarity,
}: LandingHeroProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = React.useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const discY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const glowY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const stackY = useTransform(scrollYProgress, [0, 1], [0, -14]);

  const accent = React.useMemo(
    () => resolveAccentTokens(activeConfig.accent, sitePolarity),
    [activeConfig.accent, sitePolarity]
  );

  const previewAccent = React.useMemo(
    () => resolveAccentTokens(activeConfig.accent, previewMode),
    [activeConfig.accent, previewMode]
  );

  const previewSurface = (THEME_BASES[activeConfig.base] ?? THEME_BASES.graphite)[previewMode];
  const radiusSpec = THEME_RADII[activeConfig.radius] ?? THEME_RADII.md;
  const densitySpec = THEME_DENSITIES[activeConfig.density] ?? THEME_DENSITIES.default;
  const aaRatio = previewAccent.contrast.toFixed(1);

  // Scoped accent tokens keep the hero's ambient bloom, Bauhaus disc, and
  // schematics live-synced to the selected preset while respecting site polarity.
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
      ref={heroRef}
      style={heroAccentVars}
      className="relative isolate overflow-hidden rounded-[28px] border border-border bg-card/55 px-5 py-8 sm:px-9 sm:py-11 lg:px-12 lg:py-12"
    >
      {/* Layer 1: Architectural blueprint hairline grid */}
      <div
        aria-hidden="true"
        className="usalyt-blueprint-grid pointer-events-none absolute inset-0 -z-30"
      />

      {/* Layer 2: Preset-reactive ambient radial color blur */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: glowY }}
        className="pointer-events-none absolute -top-24 right-[-6%] -z-20 h-[440px] w-[440px] rounded-full opacity-22 blur-[92px] transition-colors duration-500 dark:opacity-26"
        animate={{ backgroundColor: accent.primary }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-[18%] -z-20 h-[320px] w-[320px] rounded-full opacity-12 blur-[84px] transition-colors duration-500 dark:opacity-16"
        animate={{ backgroundColor: accent.primaryFocus }}
        transition={{ duration: 0.45, ease: EASE_OUT }}
      />

      {/* Layer 3: Subtle tactile paper/metal film grain overlay */}
      <div
        aria-hidden="true"
        className="usalyt-landing-grain pointer-events-none absolute inset-0 -z-10"
      />

      {/* Corner blueprint registration crosshairs */}
      <BlueprintCrosshair
        variant="reticle"
        className="pointer-events-none absolute top-4 left-4 text-foreground/30"
      />
      <BlueprintCrosshair
        variant="plus"
        className="pointer-events-none absolute top-4 right-4 text-foreground/30"
      />
      <BlueprintCrosshair
        variant="plus"
        className="pointer-events-none absolute bottom-4 left-4 text-foreground/30"
      />

      {/* Interlocking 12-Column Swiss / Bauhaus Hero Composition */}
      <div className="relative z-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-7">
        {/* Left Slab (Cols 1-7): Monumental Display Type + Interlocking Modules */}
        <div className="flex flex-col justify-between gap-9 lg:col-span-7">
          <div className="flex flex-col gap-5 pt-2 sm:pt-4">
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, ease: EASE_OUT }}
              className="m-0 max-w-[14ch] text-[clamp(2.65rem,5.4vw,4.95rem)] font-semibold leading-[0.95] tracking-[-0.042em] text-foreground text-balance"
            >
              Less, but better. React primitives you own.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.08, ease: EASE_OUT }}
              className="m-0 max-w-[46ch] text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Accessible Base UI components and Tailwind v4 tokens. Tune
              surfaces, semantic colors, and spacing density live, then own
              every line.
            </motion.p>

            {/* Single primary CTA + quiet architectural inline link */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.15, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-6 pt-2"
            >
              <motion.a
                href="/themes/"
                whileHover={prefersReduced ? undefined : { y: -1.5 }}
                whileTap={prefersReduced ? undefined : { scale: 0.985, y: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className="group inline-flex h-12 items-center gap-2.5 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground no-underline shadow-(--shadow-inset-hairline) transition-colors duration-150 hover:bg-primary-hover"
              >
                <span>Open Theme Studio</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </motion.a>

              <a
                href="/getting-started/installation/"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground no-underline underline-offset-4 transition-colors duration-150 hover:text-primary"
              >
                <span className="border-b border-border pb-0.5 transition-colors duration-150 group-hover:border-primary">
                  Installation guide
                </span>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </a>
            </motion.div>
          </div>

          {/* Interlocking Geometric Bottom Row (Inspired by Modular Tech & Signal Posters) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.54, delay: 0.22, ease: EASE_OUT }}
            className="grid grid-cols-1 gap-3.5 sm:grid-cols-12"
          >
            {/* Inverted Halftone Sphere Cell */}
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-foreground p-4 text-background sm:col-span-4 sm:flex-col sm:items-start sm:justify-between">
              <div className="flex w-full items-center justify-between">
                <span className="font-mono text-xs text-background/70">
                  Token field
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent.primary }}
                />
              </div>
              <div className="flex w-full items-center justify-center py-1">
                <HalftoneDotSphere
                  size={96}
                  accentColor={accent.primary}
                  dotColor="currentColor"
                />
              </div>
            </div>

            {/* Swiss Starburst & Active Profile Readout Cell */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-background/80 p-4 sm:col-span-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {activePresetLabel}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {previewSurface.canvas.toUpperCase()} ·{" "}
                    {previewAccent.primary.toUpperCase()}
                  </span>
                </div>
                <StarburstFan className="h-10 w-10 shrink-0 text-foreground" />
              </div>

              <HalftoneTextureBand
                columns={26}
                rows={3}
                direction="left"
                className="h-6 text-foreground/75"
              />
            </div>

            {/* Interactive Corner Arrow Tile */}
            <motion.a
              href="/components/button/"
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-border bg-secondary/75 p-4 text-foreground no-underline transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-background sm:col-span-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground transition-colors duration-200 group-hover:text-background/70">
                  Library
                </span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="flex flex-col">
                <span className="font-mono text-2xl font-semibold tracking-tight tabular-nums">
                  76
                </span>
                <span className="text-xs text-muted-foreground transition-colors duration-200 group-hover:text-background/75">
                  Primitives &amp; blocks
                </span>
              </div>
            </motion.a>
          </motion.div>
        </div>

        {/* Right Stage (Cols 8-12): Bauhaus Disc + Exploded S7 Stack + Frosted Glass Panel */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, delay: 0.14, ease: EASE_OUT }}
          className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-background/70 p-5 sm:min-h-[430px] sm:p-6 lg:col-span-5"
        >
          {/* Peeking Bauhaus Geometric Disc (scroll-linked parallax) */}
          <motion.div
            aria-hidden="true"
            style={prefersReduced ? undefined : { y: discY }}
            animate={{ backgroundColor: accent.primary }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="pointer-events-none absolute -top-14 -right-14 h-52 w-52 rounded-full opacity-85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-14 -right-14 h-52 w-52 rounded-full border border-foreground/15"
          />

          {/* Stage Header */}
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground">
                Modular architecture
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                Hover stack to inspect layers
              </span>
            </div>
            <div className="usalyt-glass-panel rounded-lg px-2.5 py-1 font-mono text-xs font-medium text-foreground tabular-nums">
              AA {aaRatio}:1
            </div>
          </div>

          {/* Center Focal Graphic: S7-Inspired Exploded 4-Layer Isometric UI Stack */}
          <div className="relative z-10 my-2 flex flex-1 items-center justify-center">
            <ExplodedStackSchematic
              scrollSpread={stackY}
              className="text-foreground"
            />
          </div>

          {/* Bottom Overlapping Frosted Glass Telemetry Card (Meevis / NOTHING inspired) */}
          <div className="usalyt-glass-panel relative z-10 flex items-center justify-between gap-4 rounded-xl px-4 py-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-medium text-muted-foreground">
                Contrast &amp; token curve
              </span>
              <div className="flex items-baseline gap-2 font-mono text-sm font-semibold text-foreground tabular-nums">
                <span>{previewAccent.primary.toUpperCase()}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {radiusSpec.basePx}px · {densitySpec.label}
                </span>
              </div>
            </div>

            {/* Animated micro frequency-response curve */}
            <svg
              viewBox="0 0 116 34"
              aria-hidden="true"
              className="h-8 w-28 shrink-0 overflow-visible"
            >
              <line
                x1="0"
                y1="26"
                x2="116"
                y2="26"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1"
              />
              <motion.path
                d="M 2 24 C 18 24, 24 10, 38 14 C 52 18, 60 6, 76 11 C 90 15, 98 5, 114 8"
                fill="none"
                stroke={accent.primary}
                strokeWidth="2"
                strokeLinecap="round"
                initial={prefersReduced ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT }}
              />
              <circle cx="114" cy="8" r="3" fill={accent.primary} />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
