import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "./hover-card";

describe("HoverCard Primitive Component", () => {
  it("renders trigger element", () => {
    render(
      <HoverCard>
        <HoverCardTrigger>Hover over @username</HoverCardTrigger>
        <HoverCardContent>User Profile Card</HoverCardContent>
      </HoverCard>,
    );

    expect(screen.getByText("Hover over @username")).toBeInTheDocument();
  });

  it("renders card content when open prop is true", () => {
    render(
      <HoverCard open>
        <HoverCardTrigger>@antigravity</HoverCardTrigger>
        <HoverCardContent>
          <div>User Bio Preview</div>
        </HoverCardContent>
      </HoverCard>,
    );

    expect(screen.getByText("User Bio Preview")).toBeInTheDocument();
  });

  it("merges custom className on HoverCardContent popup", () => {
    render(
      <HoverCard open>
        <HoverCardTrigger>@dev</HoverCardTrigger>
        <HoverCardContent className="my-custom-hover-card p-6">
          <div>Custom Content</div>
        </HoverCardContent>
      </HoverCard>,
    );

    expect(screen.getByText("Custom Content").parentElement).toHaveClass("my-custom-hover-card");
  });

  it("forwards ref to HoverCardContent popup element", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <HoverCard open>
        <HoverCardTrigger>Ref Test</HoverCardTrigger>
        <HoverCardContent ref={ref}>
          <div>Ref Body</div>
        </HoverCardContent>
      </HoverCard>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("uses Base UI starting/ending style transitions on HoverCardContent", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <HoverCard open>
        <HoverCardTrigger href="#profile">@usalyt</HoverCardTrigger>
        <HoverCardContent ref={ref}>Preview details</HoverCardContent>
      </HoverCard>,
    );

    expect(ref.current?.className).toContain("data-starting-style:opacity-0");
    expect(ref.current?.className).toContain("data-ending-style:opacity-0");
    expect(ref.current?.className).toContain("motion-reduce:transition-none");
    expect(ref.current?.className).not.toContain("animate-overlay-in");
  });

  it("makes HoverCardTrigger without href keyboard-focusable, opens on focus, and forwards ref", async () => {
    const user = userEvent.setup();
    const triggerRef = createRef<HTMLElement>();

    render(
      <HoverCard>
        <HoverCardTrigger ref={triggerRef} delay={0}>
          @keyboard-user
        </HoverCardTrigger>
        <HoverCardContent>Keyboard preview card</HoverCardContent>
      </HoverCard>,
    );

    expect(triggerRef.current).toBeInstanceOf(HTMLElement);
    expect(triggerRef.current).toHaveAttribute("tabindex", "0");

    await user.tab();
    expect(triggerRef.current).toHaveFocus();
    expect(await screen.findByText("Keyboard preview card")).toBeInTheDocument();
  });
});
