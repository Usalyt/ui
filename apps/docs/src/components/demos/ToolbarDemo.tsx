import * as React from "react";
import { Bold, Italic, Underline } from "lucide-react";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "@usalyt/ui";

export function ToolbarDemo() {
  const [fontSize, setFontSize] = React.useState("14px");

  return (
    <Toolbar aria-label="Editor formatting">
      <ToolbarGroup aria-label="Text styles">
        <ToolbarButton aria-label="Bold">
          <Bold className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton aria-label="Italic">
          <Italic className="h-3.5 w-3.5" />
        </ToolbarButton>
        <ToolbarButton aria-label="Underline">
          <Underline className="h-3.5 w-3.5" />
        </ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarInput
        aria-label="Font size"
        value={fontSize}
        onChange={(e) => setFontSize(e.target.value)}
        className="w-16 text-center font-mono text-xs"
      />
      <ToolbarSeparator />
      <ToolbarLink href="#usage">Docs</ToolbarLink>
    </Toolbar>
  );
}
