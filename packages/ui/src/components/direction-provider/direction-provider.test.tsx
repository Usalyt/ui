import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DirectionProvider, useDirection } from "./direction-provider";

function DirectionProbe({ testId = "dir" }: { testId?: string }) {
  const direction = useDirection();
  return <span data-testid={testId}>{direction}</span>;
}

describe("DirectionProvider Primitive Component", () => {
  it("defaults to ltr when rendered outside DirectionProvider", () => {
    render(<DirectionProbe />);
    expect(screen.getByTestId("dir")).toHaveTextContent("ltr");
  });

  it("provides rtl direction to nested consumers", () => {
    render(
      <DirectionProvider direction="rtl">
        <DirectionProbe />
      </DirectionProvider>,
    );

    expect(screen.getByTestId("dir")).toHaveTextContent("rtl");
  });

  it("allows nested DirectionProvider to override an outer direction", () => {
    render(
      <DirectionProvider direction="rtl">
        <DirectionProbe testId="outer" />
        <DirectionProvider direction="ltr">
          <DirectionProbe testId="inner" />
        </DirectionProvider>
      </DirectionProvider>,
    );

    expect(screen.getByTestId("outer")).toHaveTextContent("rtl");
    expect(screen.getByTestId("inner")).toHaveTextContent("ltr");
  });
});
