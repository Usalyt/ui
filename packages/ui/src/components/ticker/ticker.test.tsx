import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Ticker, TickerItem } from "./ticker";

describe("Ticker", () => {
  it("renders ticker items and marks the visual duplicate track aria-hidden", () => {
    const { container } = render(
      <Ticker speed="fast" direction="right" pauseOnHover aria-label="System telemetry">
        <TickerItem>CPU 42%</TickerItem>
        <TickerItem>MEM 68%</TickerItem>
      </Ticker>,
    );

    const ticker = container.querySelector('[data-slot="ticker"]');
    expect(ticker).toBeInTheDocument();
    expect(ticker).toHaveAttribute("data-speed", "fast");
    expect(ticker).toHaveAttribute("data-direction", "right");
    expect(ticker).toHaveAttribute("data-pause-on-hover", "true");

    const tracks = container.querySelectorAll('[data-slot="ticker-track"]');
    expect(tracks).toHaveLength(2);
    expect(tracks[0]).not.toHaveAttribute("aria-hidden", "true");
    expect(tracks[0]?.className).toContain("min-w-full");
    expect(tracks[0]?.className).toContain("motion-reduce:animate-none");
    expect(tracks[1]).toHaveAttribute("aria-hidden", "true");
    expect(tracks[1]).toHaveAttribute("inert");
    expect(tracks[1]?.className).toContain("min-w-full");

    const styleEl = container.querySelector("style");
    expect(styleEl?.textContent).toContain("@keyframes usalyt-ticker-marquee");
    expect(styleEl?.textContent).toContain("@media (prefers-reduced-motion: reduce)");
    expect(styleEl?.textContent).toContain(":focus-within");

    // Accessible queries only match the primary non-hidden track once
    expect(screen.getAllByText("CPU 42%")).toHaveLength(2);
    expect(tracks[0]).toHaveTextContent("CPU 42%");
  });

  it("forwards refs to Ticker and TickerItem", () => {
    const tickerRef = React.createRef<HTMLDivElement>();
    const itemRef = React.createRef<HTMLDivElement>();

    render(
      <Ticker ref={tickerRef}>
        <TickerItem ref={itemRef}>NODE-01</TickerItem>
      </Ticker>,
    );

    expect(tickerRef.current).toBeInstanceOf(HTMLDivElement);
    expect(itemRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
