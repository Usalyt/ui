import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SettingsShell } from "./settings-shell";

const meta: Meta<typeof SettingsShell> = {
  title: "Blocks/SettingsShell",
  component: SettingsShell,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-5xl p-6 sm:p-10">
      <SettingsShell />
    </div>
  ),
};
