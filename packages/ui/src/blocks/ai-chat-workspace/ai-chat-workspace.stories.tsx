import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AiChatWorkspace } from "./ai-chat-workspace";

const meta: Meta<typeof AiChatWorkspace> = {
  title: "Blocks/AiChatWorkspace",
  component: AiChatWorkspace,
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="mx-auto w-full max-w-4xl p-6 sm:p-10">
      <AiChatWorkspace />
    </div>
  ),
};
