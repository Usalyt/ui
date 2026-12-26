import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { DirectionProvider, useDirection } from "./direction-provider";

const meta: Meta<typeof DirectionProvider> = {
  title: "Primitives/DirectionProvider",
  component: DirectionProvider,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

function DirectionReadout() {
  const direction = useDirection();
  return (
    <div
      dir={direction}
      className="rounded-lg border border-border bg-card p-4 text-sm text-card-foreground"
    >
      Active reading direction: <span className="font-mono font-semibold">{direction}</span>
    </div>
  );
}

export const LeftToRight: Story = {
  render: () => (
    <DirectionProvider direction="ltr">
      <DirectionReadout />
    </DirectionProvider>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <DirectionProvider direction="rtl">
      <DirectionReadout />
    </DirectionProvider>
  ),
};
