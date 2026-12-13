import * as React from "react";
import { AlignCenter, AlignLeft, AlignRight } from "lucide-react";
import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@usalyt/ui";

export function ButtonGroupDemo() {
  const [align, setAlign] = React.useState<"left" | "center" | "right">("left");

  return (
    <div className="flex flex-wrap items-center gap-4">
      <ButtonGroup aria-label="Text alignment">
        <Button
          variant={align === "left" ? "default" : "outline"}
          size="sm"
          onClick={() => setAlign("left")}
          aria-label="Align left"
        >
          <AlignLeft className="h-4 w-4" />
        </Button>
        <Button
          variant={align === "center" ? "default" : "outline"}
          size="sm"
          onClick={() => setAlign("center")}
          aria-label="Align center"
        >
          <AlignCenter className="h-4 w-4" />
        </Button>
        <Button
          variant={align === "right" ? "default" : "outline"}
          size="sm"
          onClick={() => setAlign("right")}
          aria-label="Align right"
        >
          <AlignRight className="h-4 w-4" />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Release actions">
        <ButtonGroupText>v2.4</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button variant="outline" size="sm">
          Deploy
        </Button>
        <Button variant="outline" size="sm">
          Rollback
        </Button>
      </ButtonGroup>
    </div>
  );
}
