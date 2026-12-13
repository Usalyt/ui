import * as React from "react";
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  WidgetFrame,
  WidgetFrameContent,
  WidgetFrameFooter,
  WidgetFrameHeader,
  WidgetFrameMeta,
  WidgetFrameTitle,
} from "./widget-frame";

describe("WidgetFrame", () => {
  it("renders compound slots with semantic attributes and @container wrapper", () => {
    render(
      <WidgetFrame size="2x1" surface="default" data-testid="frame">
        <WidgetFrameHeader status={<span data-testid="status-slot">LIVE</span>}>
          <div>
            <WidgetFrameTitle dotMatrix>SYSTEM UPTIME</WidgetFrameTitle>
            <WidgetFrameMeta>NODE-01 · UTC</WidgetFrameMeta>
          </div>
        </WidgetFrameHeader>
        <WidgetFrameContent>99.98%</WidgetFrameContent>
        <WidgetFrameFooter>
          <span>Nominal</span>
        </WidgetFrameFooter>
      </WidgetFrame>,
    );

    const frame = screen.getByTestId("frame");
    expect(frame).toHaveAttribute("data-slot", "widget-frame");
    expect(frame).toHaveAttribute("data-size", "2x1");
    expect(frame).toHaveAttribute("data-surface", "default");
    expect(frame.className).toContain("@container");

    const title = screen.getByRole("heading", { name: "SYSTEM UPTIME" });
    expect(title.className).toContain("font-[family-name:var(--font-display-dot,inherit)]");
    expect(title.className).toContain("font-semibold");
    expect(screen.getByText("NODE-01 · UTC")).toBeInTheDocument();
    expect(screen.getByTestId("status-slot")).toBeInTheDocument();
    expect(screen.getByText("99.98%")).toBeInTheDocument();
    expect(screen.getByText("Nominal")).toBeInTheDocument();
  });

  it("supports inverted and matrix surfaces and size variants", () => {
    const { rerender } = render(
      <WidgetFrame size="1x1" surface="inverted" data-testid="frame">
        <WidgetFrameContent>Inverted</WidgetFrameContent>
      </WidgetFrame>,
    );

    const frame = screen.getByTestId("frame");
    expect(frame).toHaveAttribute("data-surface", "inverted");
    expect(frame).toHaveAttribute("data-size", "1x1");
    expect(frame.className).toContain("bg-foreground");
    expect(frame.className).toContain("text-background");

    rerender(
      <WidgetFrame size="2x2" surface="matrix" border="stark" data-testid="frame">
        <WidgetFrameContent>Matrix</WidgetFrameContent>
      </WidgetFrame>,
    );

    expect(frame).toHaveAttribute("data-surface", "matrix");
    expect(frame).toHaveAttribute("data-size", "2x2");
    expect(frame.className).toContain("bg-graphite-dots");
  });

  it("forwards refs to WidgetFrame and subcomponents", () => {
    const frameRef = React.createRef<HTMLDivElement>();
    const titleRef = React.createRef<HTMLHeadingElement>();
    const contentRef = React.createRef<HTMLDivElement>();

    render(
      <WidgetFrame ref={frameRef}>
        <WidgetFrameHeader>
          <WidgetFrameTitle ref={titleRef}>Ref Check</WidgetFrameTitle>
        </WidgetFrameHeader>
        <WidgetFrameContent ref={contentRef}>Body</WidgetFrameContent>
      </WidgetFrame>,
    );

    expect(frameRef.current).toBeInstanceOf(HTMLDivElement);
    expect(titleRef.current).toBeInstanceOf(HTMLHeadingElement);
    expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
