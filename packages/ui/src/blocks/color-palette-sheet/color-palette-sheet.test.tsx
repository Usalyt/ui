import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ColorPaletteSheet } from "./color-palette-sheet";

describe("ColorPaletteSheet", () => {
  it("renders circular palette hex codes and calls onDensityChange when toggled", () => {
    const onDensityChange = vi.fn();

    render(
      <ColorPaletteSheet
        surfaceSteps={[
          { name: "Canvas", hex: "#010102" },
          { name: "Step 1", hex: "#0f1011" },
        ]}
        interactionStates={[
          { label: "Rest", background: "#5e6ad2", foreground: "#ffffff" },
          { label: "Hover", background: "#828fff", foreground: "#ffffff" },
        ]}
        metrics={[
          { label: "WCAG AA", value: "4.7:1" },
          { label: "Base radius", value: "8px" },
        ]}
        densityOptions={[
          { id: "compact", label: "90%", fillPercent: 34 },
          { id: "default", label: "100%", fillPercent: 66 },
          { id: "comfortable", label: "110%", fillPercent: 100 },
        ]}
        activeDensityId="default"
        onDensityChange={onDensityChange}
        profileTags={["Linear", "Dark canvas"]}
        swatches={[
          { label: "Canvas", hex: "#010102" },
          { label: "Accent", hex: "#5e6ad2" },
        ]}
      />,
    );

    expect(screen.getByText("010102")).toBeInTheDocument();
    expect(screen.getByText("5E6AD2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "110%" }));
    expect(onDensityChange).toHaveBeenCalledWith("comfortable");
  });
});
