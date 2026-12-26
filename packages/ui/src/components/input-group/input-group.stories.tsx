import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Globe, Search, Send } from "lucide-react";
import { Kbd } from "../kbd";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./input-group";

const meta: Meta<typeof InputGroup> = {
  title: "Primitives/InputGroup",
  component: InputGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-md space-y-4">
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search commands" placeholder="Search commands..." />
        <InputGroupAddon align="inline-end">
          <Kbd size="sm">⌘K</Kbd>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupAddon align="inline-start">
          <InputGroupText>
            <Globe aria-hidden="true" />
            https://
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Workspace domain" placeholder="usalyt" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.app</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};

export const WithBlockAddons: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <InputGroup>
        <InputGroupAddon align="block-start">
          <InputGroupText>Release note</InputGroupText>
          <InputGroupText className="font-mono">Markdown</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea
          aria-label="Release note body"
          placeholder="Summarize changes in this build..."
        />
        <InputGroupAddon align="block-end">
          <InputGroupText className="tabular-nums">0 / 280</InputGroupText>
          <InputGroupButton variant="default" size="sm">
            <Send className="size-3.5" aria-hidden="true" />
            Publish
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  ),
};
