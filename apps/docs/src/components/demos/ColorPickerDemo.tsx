import * as React from "react";
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerInput,
  ColorPickerSwatches,
  ColorPickerTrigger,
} from "@usalyt/ui";

export function ColorPickerDemo() {
  const [color, setColor] = React.useState("#d71921");

  return (
    <div className="flex items-center gap-4">
      <ColorPicker value={color} onValueChange={setColor}>
        <ColorPickerTrigger />
        <ColorPickerContent>
          <ColorPickerSwatches />
          <ColorPickerInput showCopy />
        </ColorPickerContent>
      </ColorPicker>
      <span className="font-mono text-xs text-muted-foreground">Active token: {color}</span>
    </div>
  );
}
