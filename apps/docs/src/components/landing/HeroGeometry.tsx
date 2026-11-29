import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Deterministic 3D halftone dot-sphere with a continuous wave color-alternating
 * ripple between `currentColor` and `var(--color-primary)`.
 * Every coordinate is deterministic so SSR and client hydration match identically.
 */
export function HalftoneDotSphere({
  className = "",
  accentColor = "var(--color-primary)",
  dotColor = "currentColor",
  size = 112,
}: {
  className?: string;
  accentColor?: string;
  dotColor?: string;
  size?: number;
}) {
  const prefersReduced = useReducedMotion();

  const dots = React.useMemo(() => {
    const pts: Array<{
      x: number;
      y: number;
      r: number;
      o: number;
      delay: string;
    }> = [];
    const latSteps = 12;
    const radius = 44;
    const cx = 50;
    const cy = 50;

    for (let i = 1; i < latSteps; i++) {
      const phi = (i / latSteps) * Math.PI;
      const ringRadius = Math.sin(phi) * radius;
      const y = cy - Math.cos(phi) * radius;
      const lonSteps = Math.max(6, Math.round(Math.sin(phi) * 22));

      for (let j = 0; j < lonSteps; j++) {
        const theta = (j / lonSteps) * Math.PI * 2 + i * 0.16;
        const z = Math.cos(theta) * Math.sin(phi);
        if (z < -0.22) continue;
        const x = cx + Math.sin(theta) * ringRadius;
        const depth = (z + 0.25) / 1.25;
        const r = Number((0.72 + depth * 1.45).toFixed(2));
        const o = Number((0.2 + depth * 0.72).toFixed(2));
        // Diagonal spherical wave phase across x + y
        const phase = ((x + y) / 100) * 1.9;
        pts.push({
          x: Number(x.toFixed(2)),
          y: Number(y.toFixed(2)),
          r,
          o,
          delay: `${phase.toFixed(2)}s`,
        });
      }
    }
    return pts;
  }, []);

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ "--wave-accent": accentColor } as React.CSSProperties}
      className={`select-none ${className}`}
      whileHover={prefersReduced ? undefined : { rotate: 18, scale: 1.04 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
    >
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke={dotColor}
        strokeOpacity="0.14"
        strokeWidth="0.65"
        strokeDasharray="2 3"
      />
      {dots.map((pt, idx) => (
        <circle
          key={idx}
          cx={pt.x}
          cy={pt.y}
          r={pt.r}
          className={prefersReduced ? undefined : "usalyt-wave-dot"}
          fill={dotColor}
          fillOpacity={pt.o}
          style={
            {
              "--dot-base-opacity": pt.o,
              animationDelay: pt.delay,
              animationDuration: "4.2s",
            } as React.CSSProperties
          }
        />
      ))}
    </motion.svg>
  );
}

const STACK_LAYERS = [
  {
    id: "theme",
    label: "Theme Engine",
    baseY: 0,
    spreadY: -18,
    accent: true,
    detail: "CSS Tokens · WCAG AA",
  },
  {
    id: "blocks",
    label: "UI Blocks",
    baseY: 36,
    spreadY: -6,
    accent: false,
    detail: "16 Operational Layouts",
  },
  {
    id: "primitives",
    label: "Base UI Primitives",
    baseY: 72,
    spreadY: 8,
    accent: false,
    detail: "60 Accessible Parts",
  },
  {
    id: "tokens",
    label: "Tailwind v4 Core",
    baseY: 108,
    spreadY: 22,
    accent: false,
    detail: "Zero Lock-in Source",
  },
] as const;

/**
 * S7-inspired exploded isometric hardware schematic representing Usalyt's
 * 4-layer open-code UI architecture. Plates spring apart on hover and carry
 * a gentle cascading wave color pulse from bottom layer to top.
 */
export function ExplodedStackSchematic({
  className = "",
}: {
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const [expanded, setExpanded] = React.useState(false);

  return (
    <div
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      tabIndex={0}
      role="img"
      aria-label="Exploded four-layer UI architecture: Tailwind v4 Core, Base UI Primitives, UI Blocks, and Theme Engine"
      className={`relative flex w-full flex-col items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <svg
        viewBox="0 0 432 280"
        className="h-auto w-full max-w-[440px] overflow-visible select-none"
        aria-hidden="true"
      >
        <line
          x1="168"
          y1="14"
          x2="168"
          y2="254"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="0.75"
          strokeDasharray="3 4"
        />
        <line
          x1="62"
          y1="82"
          x2="62"
          y2="220"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="0.75"
        />
        <line
          x1="274"
          y1="82"
          x2="274"
          y2="220"
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeWidth="0.75"
        />

        {[...STACK_LAYERS].reverse().map((layer, revIdx) => {
          const idx = STACK_LAYERS.length - 1 - revIdx;
          const targetY =
            expanded && !prefersReduced ? layer.baseY + layer.spreadY : layer.baseY;
          const waveDelay = `${(revIdx * 0.65).toFixed(2)}s`;
          return (
            <motion.g
              key={layer.id}
              initial={false}
              animate={{ y: targetY }}
              transition={{
                type: "spring",
                stiffness: 280,
                damping: 25,
                delay: expanded ? idx * 0.025 : 0,
              }}
            >
              <path
                d="M 168 38 L 274 86 L 274 96 L 168 144 L 62 96 L 62 86 Z"
                fill="var(--color-background)"
                fillOpacity="0.78"
                stroke="currentColor"
                strokeOpacity={layer.accent ? "0.65" : "0.28"}
                strokeWidth="1.15"
              />
              <path
                d="M 168 38 L 274 86 L 168 134 L 62 86 Z"
                fill={
                  layer.accent
                    ? "color-mix(in oklab, var(--color-primary) 14%, var(--color-card))"
                    : "var(--color-card)"
                }
                fillOpacity={layer.accent ? "0.96" : "0.9"}
                stroke={layer.accent ? "var(--color-primary)" : "currentColor"}
                strokeOpacity={layer.accent ? "0.95" : "0.34"}
                strokeWidth={layer.accent ? "1.45" : "1.15"}
                className={prefersReduced ? undefined : "usalyt-wave-stroke"}
                style={{
                  animationDelay: waveDelay,
                  animationDuration: "4.6s",
                }}
              />

              {layer.id === "theme" && (
                <>
                  <ellipse
                    cx="168"
                    cy="86"
                    rx="36"
                    ry="16.5"
                    fill="none"
                    stroke="var(--color-primary)"
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx="168"
                    cy="86"
                    rx="18"
                    ry="8.2"
                    fill="var(--color-primary)"
                    fillOpacity="0.2"
                    stroke="var(--color-primary)"
                    strokeWidth="1.1"
                  />
                  <circle
                    cx="195"
                    cy="76"
                    r="3.2"
                    className={prefersReduced ? undefined : "usalyt-wave-dot"}
                    fill="var(--color-primary)"
                    style={
                      {
                        "--dot-base-opacity": 0.9,
                        animationDelay: waveDelay,
                        animationDuration: "4.6s",
                      } as React.CSSProperties
                    }
                  />
                </>
              )}

              {layer.id === "blocks" && (
                <>
                  <path
                    d="M 134 78 L 168 62 L 202 78 L 168 94 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.4"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M 106 86 L 136 72 L 166 86 L 136 100 Z"
                    fill="currentColor"
                    fillOpacity="0.08"
                    stroke="currentColor"
                    strokeOpacity="0.32"
                    strokeWidth="0.85"
                  />
                  <path
                    d="M 170 86 L 200 72 L 230 86 L 200 100 Z"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.32"
                    strokeWidth="0.85"
                  />
                </>
              )}

              {layer.id === "primitives" && (
                <>
                  <line
                    x1="126"
                    y1="86"
                    x2="210"
                    y2="86"
                    stroke="currentColor"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  <circle cx="144" cy="86" r="2.6" fill="currentColor" fillOpacity="0.55" />
                  <circle cx="168" cy="86" r="2.6" fill="var(--color-primary)" />
                  <circle cx="192" cy="86" r="2.6" fill="currentColor" fillOpacity="0.55" />
                </>
              )}

              {layer.id === "tokens" && (
                <path
                  d="M 116 86 L 168 62 L 220 86 L 168 110 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                  strokeDasharray="2 3"
                />
              )}

              <line
                x1="274"
                y1="86"
                x2="294"
                y2="86"
                stroke={layer.accent ? "var(--color-primary)" : "currentColor"}
                strokeOpacity={layer.accent ? "0.9" : "0.28"}
                strokeWidth="0.9"
                className={prefersReduced ? undefined : "usalyt-wave-stroke"}
                style={{
                  animationDelay: waveDelay,
                  animationDuration: "4.6s",
                }}
              />
              <circle
                cx="294"
                cy="86"
                r="2.2"
                fill={layer.accent ? "var(--color-primary)" : "currentColor"}
                fillOpacity={layer.accent ? "1" : "0.45"}
                className={prefersReduced ? undefined : "usalyt-wave-dot"}
                style={
                  {
                    "--dot-base-opacity": layer.accent ? 0.95 : 0.45,
                    animationDelay: waveDelay,
                    animationDuration: "4.6s",
                  } as React.CSSProperties
                }
              />
              <text
                x="302"
                y="84"
                fill="currentColor"
                fillOpacity={layer.accent ? "0.96" : "0.75"}
                fontSize="9.5"
                fontFamily="var(--font-mono)"
                fontWeight={layer.accent ? "600" : "500"}
              >
                {layer.label}
              </text>
              <text
                x="302"
                y="96"
                fill="currentColor"
                fillOpacity="0.46"
                fontSize="8"
                fontFamily="var(--font-mono)"
              >
                {layer.detail}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Deterministic procedural halftone dot-matrix density band with a fluid
 * travelling color wave alternating smoothly between `currentColor` and
 * `var(--color-primary)`.
 */
export function HalftoneTextureBand({
  className = "",
  columns = 56,
  rows = 5,
  direction = "center",
}: {
  className?: string;
  columns?: number;
  rows?: number;
  direction?: "left" | "right" | "center";
}) {
  const prefersReduced = useReducedMotion();

  const dots = React.useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      r: number;
      o: number;
      delay: string;
    }> = [];
    const spacing = 10;

    for (let c = 0; c < columns; c++) {
      const normX = c / Math.max(1, columns - 1);
      const density =
        direction === "left"
          ? 1 - normX
          : direction === "right"
            ? normX
            : 1 - Math.abs(normX - 0.5) * 1.85;

      for (let r = 0; r < rows; r++) {
        const hash = ((c * 73 + r * 37 + c * r * 11) % 100) / 100;
        const threshold = Math.max(0.08, Math.min(0.95, density * 0.92 + 0.14));
        if (hash > threshold) continue;

        const radius = Number((0.95 + density * 1.45).toFixed(2));
        const opacity = Number((0.18 + density * 0.5).toFixed(2));
        // Travelling sinusoidal wave delay across columns & rows
        const waveDelay = (c / Math.max(1, columns)) * 2.8 + r * 0.16;

        items.push({
          x: c * spacing + 5,
          y: r * spacing + 5,
          r: radius,
          o: opacity,
          delay: `${waveDelay.toFixed(2)}s`,
        });
      }
    }
    return items;
  }, [columns, rows, direction]);

  const width = columns * 10;
  const height = rows * 10;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={`h-10 w-full select-none ${className}`}
    >
      {dots.map((d, idx) => (
        <circle
          key={idx}
          cx={d.x}
          cy={d.y}
          r={d.r}
          className={prefersReduced ? undefined : "usalyt-wave-dot"}
          fill="currentColor"
          fillOpacity={d.o}
          style={
            {
              "--dot-base-opacity": d.o,
              animationDelay: d.delay,
              animationDuration: "3.6s",
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

/**
 * Optical radial starburst fan with a smooth wave sweep alternating colors
 * across the 14 rays.
 */
export function StarburstFan({ className = "" }: { className?: string }) {
  const prefersReduced = useReducedMotion();
  const rays = 14;
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className={`h-11 w-11 select-none ${className}`}
    >
      {Array.from({ length: rays }).map((_, idx) => {
        const angle = (idx / (rays - 1)) * Math.PI;
        const x2 = 40 + Math.cos(angle) * 36;
        const y2 = 64 - Math.sin(angle) * 52;
        return (
          <line
            key={idx}
            x1="40"
            y1="64"
            x2={Number(x2.toFixed(1))}
            y2={Number(y2.toFixed(1))}
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            className={prefersReduced ? undefined : "usalyt-wave-stroke"}
            style={{
              animationDelay: `${(idx * 0.14).toFixed(2)}s`,
              animationDuration: "3.2s",
            }}
          />
        );
      })}
    </svg>
  );
}
