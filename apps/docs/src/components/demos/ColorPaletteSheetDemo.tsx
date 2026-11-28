import * as React from "react";
import { ColorPaletteSheet } from "@usalyt/ui";

export function ColorPaletteSheetDemo() {
  const [density, setDensity] = React.useState("default");

  return (
    <div className="w-full">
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
        densityOptions={[
          { id: "compact", label: "90%", fillPercent: 34 },
          { id: "default", label: "100%", fillPercent: 66 },
          { id: "comfortable", label: "110%", fillPercent: 100 },
        ]}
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
}
