import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerInput,
  ColorPickerSwatches,
  ColorPickerTrigger,
} from "./color-picker";

const meta: Meta<typeof ColorPicker> = {
  title: "Primitives/ColorPicker",
  component: ColorPicker,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [color, setColor] = React.useState("#f2541b");

    return (
      <div className="flex items-center gap-4">
        <ColorPicker value={color} onValueChange={setColor}>
          <ColorPickerTrigger />
          <ColorPickerContent>
            <ColorPickerSwatches />
            <ColorPickerInput />
          </ColorPickerContent>
        </ColorPicker>
        <span className="font-mono text-xs text-muted-foreground">Active: {color}</span>
      </div>
    );
  },
};
