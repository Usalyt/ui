import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty";

describe("Empty Primitive Component", () => {
  it("renders semantic empty state composition with icon media", () => {
    render(
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon" data-testid="empty-media">
            <span aria-hidden="true">!</span>
          </EmptyMedia>
          <EmptyTitle>No deployments found</EmptyTitle>
          <EmptyDescription>
            Create your first deployment to inspect telemetry and build logs.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button>New Deployment</Button>
        </EmptyContent>
      </Empty>,
    );

    expect(screen.getByRole("heading", { name: "No deployments found" })).toBeInTheDocument();
    expect(
      screen.getByText("Create your first deployment to inspect telemetry and build logs."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("empty-media")).toHaveAttribute("data-variant", "icon");
    expect(screen.getByRole("button", { name: "New Deployment" })).toBeInTheDocument();
  });

  it("supports default media variant and ref forwarding", () => {
    const emptyRef = createRef<HTMLDivElement>();
    const mediaRef = createRef<HTMLDivElement>();

    render(
      <Empty ref={emptyRef} className="custom-empty">
        <EmptyHeader>
          <EmptyMedia ref={mediaRef}>Illustration</EmptyMedia>
          <EmptyTitle>Inbox zero</EmptyTitle>
        </EmptyHeader>
      </Empty>,
    );

    expect(emptyRef.current).toBeInstanceOf(HTMLDivElement);
    expect(emptyRef.current).toHaveClass("custom-empty");
    expect(mediaRef.current).toHaveAttribute("data-variant", "default");
  });
});
