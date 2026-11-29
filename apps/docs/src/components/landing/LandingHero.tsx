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
import {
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
 * Expanded-Y functionalist hero honoring Dieter Rams restraint while giving
 * every module generous vertical breathing room:
 * - Zero scroll-linked JS positioning (clean async panning in Firefox)
 * - Zero background color gradients; frosted hardware glassmorphism blur over
 *   crisp blueprint geometry
 * - Monumental headline + primary CTA + restored 3 interlocking modules
 *   (`Token field` dot-sphere, active preset readout, `Library 76` tile)
 * - Clean right-hand `Modular architecture` glass stage with S7 isometric stack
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
      className="relative isolate flex min-h-[calc(100dvh-6.5rem)] flex-col justify-center border-b border-border py-12 sm:py-16 lg:min-h-[740px] lg:py-20"
    >
      {/* Subtle architectural blueprint hairline grid across hero canvas */}
      <div
        aria-hidden="true"
        className="usalyt-blueprint-grid pointer-events-none absolute inset-0 -z-20 opacity-75"
      />
      {/* Tactile matte grain overlay */}
      <div
        aria-hidden="true"
        className="usalyt-landing-grain pointer-events-none absolute inset-0 -z-10"
      />

      <div className="relative z-10 grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left Zone (Cols 1-7): Airy Display Type + Restored 3 Interlocking Modules */}
        <div className="flex flex-col justify-between gap-12 lg:col-span-7">
          <div className="flex flex-col gap-6 pt-2">
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: EASE_OUT }}
              className="m-0 max-w-[14ch] text-[clamp(2.85rem,5.5vw,5.15rem)] font-semibold leading-[0.95] tracking-[-0.042em] text-foreground text-balance"
            >
              Less, but better. React primitives you own.
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06, ease: EASE_OUT }}
              className="m-0 max-w-[46ch] text-base leading-relaxed text-muted-foreground sm:text-lg"
            >
              Accessible Base UI components and Tailwind v4 tokens. Tune
              surfaces, semantic colors, and spacing density live, then own
              every line.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.46, delay: 0.12, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-6 pt-2"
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
          </div>

          {/* Restored 3 Interlocking Bottom Modules with Airy Spacing & Frosted Blur */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-12"
          >
            {/* Inverted Halftone Sphere Cell */}
            <div className="flex min-h-[168px] items-center justify-between gap-4 rounded-2xl bg-foreground p-5 text-background sm:col-span-4 sm:flex-col sm:items-start sm:justify-between">
              <div className="flex items-center gap-2.5 sm:w-full sm:justify-between">
                <span className="font-mono text-xs text-background/75">
                  Token field
                </span>
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent.primary }}
                />
              </div>
              <div className="flex items-center justify-center sm:w-full">
                <HalftoneDotSphere
                  size={104}
                  accentColor={accent.primary}
                  dotColor="currentColor"
                />
              </div>
            </div>

            {/* Frosted Active Preset & Starburst Cell */}
            <div className="usalyt-glass-panel flex min-h-[168px] flex-col justify-between gap-5 rounded-2xl p-5 sm:col-span-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-foreground">
                    {activePresetLabel}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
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
                className="h-7 text-foreground/75"
              />
            </div>

            {/* Interactive Corner Arrow Tile */}
            <motion.a
              href="/components/button/"
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              transition={{ type: "spring", stiffness: 360, damping: 26 }}
              className="usalyt-glass-panel group flex min-h-[168px] flex-col justify-between gap-4 rounded-2xl p-5 text-foreground no-underline transition-colors duration-200 hover:border-foreground hover:bg-foreground hover:text-background sm:col-span-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted-foreground transition-colors duration-200 group-hover:text-background/70">
                  Library
                </span>
                <ArrowUpRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums">
                  76
                </span>
                <span className="text-xs text-muted-foreground transition-colors duration-200 group-hover:text-background/75">
                  Primitives &amp; blocks
                </span>
              </div>
            </motion.a>
          </motion.div>
        </div>

        {/* Right Zone (Cols 8-12): Tall Frosted Architectural Stage (No Corner Disc, Zero Gradient) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.52, delay: 0.1, ease: EASE_OUT }}
          className="usalyt-glass-panel relative flex min-h-[440px] flex-col justify-between overflow-hidden rounded-2xl sm:min-h-[520px] lg:col-span-5 lg:min-h-[580px]"
        >
          {/* Subtle inner drafting grid visible through the frosted glass surface */}
          <div
            aria-hidden="true"
            className="usalyt-blueprint-grid pointer-events-none absolute inset-0 opacity-65"
          />

          {/* Stage Header */}
          <div className="relative z-10 flex items-center justify-between gap-3 px-6 pt-6 sm:px-7 sm:pt-7">
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-foreground">
                Modular architecture
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                Hover stack to inspect layers
              </span>
            </div>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              AA {aaRatio}:1
            </span>
          </div>

          {/* Center Interactive S7-Inspired 4-Layer Isometric UI Stack */}
          <div className="relative z-10 flex flex-1 items-center justify-center px-5 py-6 sm:px-8">
            <ExplodedStackSchematic className="text-foreground" />
          </div>

          {/* Bottom Frosted Spec Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 bg-background/55 px-6 py-4 backdrop-blur-md sm:px-7">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-muted-foreground">
                Active token profile
              </span>
              <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                {previewAccent.primary.toUpperCase()} · {radiusSpec.basePx}px ·{" "}
                {densitySpec.label}
              </span>
            </div>

            <svg
              viewBox="0 0 96 28"
              aria-hidden="true"
              className="h-7 w-24 shrink-0 overflow-visible"
            >
              <line
                x1="0"
                y1="22"
                x2="96"
                y2="22"
                stroke="currentColor"
                strokeOpacity="0.16"
                strokeWidth="1"
              />
              <motion.path
                d="M 2 20 C 16 20, 22 9, 34 12 C 46 15, 52 5, 66 9 C 78 12, 84 4, 94 7"
                fill="none"
                stroke={accent.primary}
                strokeWidth="2"
                strokeLinecap="round"
                initial={prefersReduced ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.25, ease: EASE_OUT }}
              />
              <circle cx="94" cy="7" r="2.8" fill={accent.primary} />
            </svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
