import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotMatrixDisplay } from "./dot-matrix-display";

const meta: Meta<typeof DotMatrixDisplay> = {
  title: "Primitives/DotMatrixDisplay",
  component: DotMatrixDisplay,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6 text-foreground">
      <DotMatrixDisplay glyph="clock" value=" 09:42" dotSize={4} gap={1.5} />
      <DotMatrixDisplay value="+98.4%" tone="primary" dotShape="square" dotSize={3.5} />
      <DotMatrixDisplay glyph="signal" value=" SYNC OK" tone="success" wave />
    </div>
  ),
};

export const PresetGlyphs: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-foreground bg-foreground p-6 text-background">
      <DotMatrixDisplay glyph="pulse" dotSize={4} tone="primary" />
      <DotMatrixDisplay glyph="signal" dotSize={4} />
      <DotMatrixDisplay glyph="arrow-up" dotSize={4} tone="success" />
      <DotMatrixDisplay glyph="arrow-down" dotSize={4} tone="danger" />
      <DotMatrixDisplay glyph="battery" dotSize={4} />
      <DotMatrixDisplay glyph="clock" dotSize={4} />
    </div>
  ),
};
