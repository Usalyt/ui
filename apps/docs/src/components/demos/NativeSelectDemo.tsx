import * as React from "react";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@usalyt/ui";

export function NativeSelectDemo() {
  const [preset, setPreset] = React.useState("nothing");

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <label htmlFor="demo-preset-select" className="text-xs font-medium text-muted-foreground">
        Theme preset
      </label>
      <NativeSelect
        id="demo-preset-select"
        value={preset}
        onChange={(e) => setPreset(e.target.value)}
      >
        <NativeSelectOptGroup label="Hardware & Functional">
          <NativeSelectOption value="graphite">Graphite (Default)</NativeSelectOption>
          <NativeSelectOption value="nothing">Nothing</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Editorial & Dense">
          <NativeSelectOption value="linear">Linear Craft</NativeSelectOption>
          <NativeSelectOption value="console-dense">Console Dense</NativeSelectOption>
          <NativeSelectOption value="editorial-stone">Editorial Stone</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>
    </div>
  );
}
