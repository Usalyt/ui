import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColorPaletteSheet } from "./color-palette-sheet";

const meta: Meta<typeof ColorPaletteSheet> = {
  title: "Blocks/ColorPaletteSheet",
  component: ColorPaletteSheet,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const DENSITY_OPTIONS = [
  { id: "compact", label: "90%", fillPercent: 34 },
  { id: "default", label: "100%", fillPercent: 66 },
  { id: "comfortable", label: "110%", fillPercent: 100 },
];

export const BraunRamsLight: Story = {
  render: () => {
    const [density, setDensity] = React.useState("default");
    return (
      <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
        <ColorPaletteSheet
          surfaceSteps={[
            { name: "Canvas", hex: "#f4f3ef" },
            { name: "Step 1", hex: "#ffffff" },
            { name: "Step 2", hex: "#eae8e2" },
            { name: "Step 3", hex: "#e1dfd8" },
          ]}
          interactionStates={[
            { label: "Rest", background: "#c83e0b", foreground: "#ffffff" },
            { label: "Hover", background: "#b03508", foreground: "#ffffff" },
            { label: "Focus", background: "#ea4b14", foreground: "#ffffff" },
          ]}
          metrics={[
            { label: "WCAG AA", value: "5.1:1" },
            { label: "Base radius", value: "6px" },
            { label: "Spacing unit", value: "0.25rem" },
          ]}
          densityOptions={DENSITY_OPTIONS}
          activeDensityId={density}
          onDensityChange={setDensity}
          profileTags={[
            "Braun Rams",
            "Light canvas",
            "6px radius",
            density === "compact"
              ? "90% density"
              : density === "comfortable"
                ? "110% density"
                : "100% density",
            "Inter Variable",
          ]}
          swatches={[
            { label: "Canvas", hex: "#f4f3ef" },
            { label: "Surface", hex: "#ffffff" },
            { label: "Border", hex: "#d8d5cd" },
            { label: "Muted", hex: "#52514e" },
            { label: "Ink", hex: "#121213" },
            { label: "Accent", hex: "#c83e0b" },
          ]}
          accentColor="#c83e0b"
          sampleRadius="6px"
        />
      </div>
    );
  },
};

export const TP7GraphiteDark: Story = {
  render: () => (
    <div className="dark mx-auto w-full max-w-6xl rounded-xl bg-[#0e0e10] p-8 text-[#f2f1ed] sm:p-12">
      <ColorPaletteSheet
        surfaceSteps={[
          { name: "Canvas", hex: "#0e0e10" },
          { name: "Step 1", hex: "#161618" },
          { name: "Step 2", hex: "#1e1e21" },
          { name: "Step 3", hex: "#26262a" },
        ]}
        interactionStates={[
          { label: "Rest", background: "#f2541b", foreground: "#0e0e10" },
          { label: "Hover", background: "#ff6b35", foreground: "#0e0e10" },
          { label: "Focus", background: "#f2541b", foreground: "#0e0e10" },
        ]}
        metrics={[
          { label: "WCAG AA", value: "5.6:1" },
          { label: "Base radius", value: "6px" },
          { label: "Spacing unit", value: "0.25rem" },
        ]}
        densityOptions={DENSITY_OPTIONS}
        activeDensityId="default"
        profileTags={[
          "Braun Rams",
          "Dark canvas",
          "6px radius",
          "100% density",
          "Inter Variable",
        ]}
        swatches={[
          { label: "Canvas", hex: "#0e0e10" },
          { label: "Surface", hex: "#161618" },
          { label: "Border", hex: "#28282c" },
          { label: "Muted", hex: "#96948e" },
          { label: "Ink", hex: "#f2f1ed" },
          { label: "Accent", hex: "#f2541b" },
        ]}
        accentColor="#f2541b"
        sampleRadius="6px"
      />
    </div>
  ),
};

export const LinearDark: Story = {
  render: () => (
    <div className="dark mx-auto w-full max-w-6xl rounded-xl bg-[#010102] p-8 text-[#f7f8f8] sm:p-12">
      <ColorPaletteSheet
        surfaceSteps={[
          { name: "Canvas", hex: "#010102" },
          { name: "Step 1", hex: "#0f1011" },
          { name: "Step 2", hex: "#141516" },
          { name: "Step 3", hex: "#18191a" },
        ]}
        interactionStates={[
          { label: "Rest", background: "#5e6ad2", foreground: "#ffffff" },
          { label: "Hover", background: "#828fff", foreground: "#ffffff" },
          { label: "Focus", background: "#5e69d1", foreground: "#ffffff" },
        ]}
        metrics={[
          { label: "WCAG AA", value: "4.7:1" },
          { label: "Base radius", value: "10px" },
          { label: "Spacing unit", value: "0.25rem" },
        ]}
        densityOptions={DENSITY_OPTIONS}
        activeDensityId="default"
        profileTags={[
          "Linear",
          "Dark canvas",
          "10px radius",
          "100% density",
          "Inter Variable",
        ]}
        swatches={[
          { label: "Canvas", hex: "#010102" },
          { label: "Surface", hex: "#0f1011" },
          { label: "Border", hex: "#23252a" },
          { label: "Muted", hex: "#8a8f98" },
          { label: "Ink", hex: "#f7f8f8" },
          { label: "Accent", hex: "#5e6ad2" },
        ]}
        accentColor="#5e6ad2"
        sampleRadius="10px"
      />
    </div>
  ),
};
