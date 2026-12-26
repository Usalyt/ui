import * as React from "react";
import { DotMatrixDisplay } from "@usalyt/ui";

export function DotMatrixDisplayDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-border bg-card px-6 py-5">
      <DotMatrixDisplay value="14:08" tone="default" />
      <DotMatrixDisplay glyph="pulse" value="98%" tone="primary" wave />
      <DotMatrixDisplay glyph="battery" value="OK" tone="success" dotShape="square" />
    </div>
  );
}
