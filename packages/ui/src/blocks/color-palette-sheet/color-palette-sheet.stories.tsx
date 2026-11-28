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

export const LinearDark: Story = {
  render: () => {
    const [density, setDensity] = React.useState("default");
    return (
      <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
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
            { label: "Base radius", value: "8px" },
            { label: "Spacing unit", value: "0.25rem" },
          ]}
          densityOptions={DENSITY_OPTIONS}
          activeDensityId={density}
          onDensityChange={setDensity}
          profileTags={[
            "Linear",
            "Dark canvas",
            "8px radius",
            density === "compact"
              ? "90% density"
              : density === "comfortable"
                ? "110% density"
                : "100% density",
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
        />
      </div>
    );
  },
};

export const MinimalLight: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
      <ColorPaletteSheet
        surfaceSteps={[
          { name: "Canvas", hex: "#ffffff" },
          { name: "Step 1", hex: "#fafafa" },
          { name: "Step 2", hex: "#f4f4f5" },
          { name: "Step 3", hex: "#e4e4e7" },
        ]}
        interactionStates={[
          { label: "Rest", background: "#111113", foreground: "#ffffff" },
          { label: "Hover", background: "#27272a", foreground: "#ffffff" },
          { label: "Focus", background: "#18181b", foreground: "#ffffff" },
        ]}
        metrics={[
          { label: "WCAG AAA", value: "18.9:1" },
          { label: "Base radius", value: "4px" },
          { label: "Spacing unit", value: "0.25rem" },
        ]}
        densityOptions={DENSITY_OPTIONS}
        activeDensityId="default"
        profileTags={[
          "Zinc",
          "Light canvas",
          "4px radius",
          "100% density",
          "Inter Variable",
        ]}
        swatches={[
          { label: "Canvas", hex: "#ffffff" },
          { label: "Surface", hex: "#fafafa" },
          { label: "Border", hex: "#e4e4e7" },
          { label: "Muted", hex: "#52525b" },
          { label: "Ink", hex: "#09090b" },
          { label: "Accent", hex: "#111113" },
        ]}
        accentColor="#111113"
        sampleRadius="4px"
      />
    </div>
  ),
};

export const EditorialStone: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-6xl p-8 sm:p-12">
      <ColorPaletteSheet
        surfaceSteps={[
          { name: "Canvas", hex: "#11100e" },
          { name: "Step 1", hex: "#1a1815" },
          { name: "Step 2", hex: "#211e1b" },
          { name: "Step 3", hex: "#292521" },
        ]}
        interactionStates={[
          { label: "Rest", background: "#059669", foreground: "#ffffff" },
          { label: "Hover", background: "#10b981", foreground: "#ffffff" },
          { label: "Focus", background: "#047857", foreground: "#ffffff" },
        ]}
        metrics={[
          { label: "WCAG AA", value: "5.2:1" },
          { label: "Base radius", value: "12px" },
          { label: "Spacing unit", value: "0.275rem" },
        ]}
        densityOptions={DENSITY_OPTIONS}
        activeDensityId="comfortable"
        profileTags={[
          "Stone",
          "Dark canvas",
          "12px radius",
          "110% density",
          "System Sans",
        ]}
        swatches={[
          { label: "Canvas", hex: "#11100e" },
          { label: "Surface", hex: "#1a1815" },
          { label: "Border", hex: "#35302a" },
          { label: "Muted", hex: "#a8a29e" },
          { label: "Ink", hex: "#fafaf9" },
          { label: "Accent", hex: "#059669" },
        ]}
        accentColor="#059669"
        sampleRadius="12px"
      />
    </div>
  ),
};
