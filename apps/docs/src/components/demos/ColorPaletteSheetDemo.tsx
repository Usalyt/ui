import * as React from "react";
import { ColorPaletteSheet } from "@usalyt/ui";

export function ColorPaletteSheetDemo() {
  const [density, setDensity] = React.useState("default");

  return (
    <div className="w-full">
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
        densityOptions={[
          { id: "compact", label: "90%", fillPercent: 34 },
          { id: "default", label: "100%", fillPercent: 66 },
          { id: "comfortable", label: "110%", fillPercent: 100 },
        ]}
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
}
