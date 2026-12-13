import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./native-select";

const meta: Meta<typeof NativeSelect> = {
  title: "Primitives/NativeSelect",
  component: NativeSelect,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-xs space-y-4">
      <NativeSelect aria-label="Region" defaultValue="us-east">
        <NativeSelectOptGroup label="Americas">
          <NativeSelectOption value="us-east">US East (N. Virginia)</NativeSelectOption>
          <NativeSelectOption value="us-west">US West (Oregon)</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Europe">
          <NativeSelectOption value="eu-central">EU Central (Frankfurt)</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>

      <NativeSelect aria-label="Small select" size="sm" defaultValue="fast">
        <NativeSelectOption value="fast">Fast (150ms)</NativeSelectOption>
        <NativeSelectOption value="normal">Normal (250ms)</NativeSelectOption>
      </NativeSelect>

      <NativeSelect aria-label="Invalid select" size="lg" invalid defaultValue="">
        <NativeSelectOption value="">Select a cluster...</NativeSelectOption>
        <NativeSelectOption value="prod">Production</NativeSelectOption>
      </NativeSelect>
    </div>
  ),
};
