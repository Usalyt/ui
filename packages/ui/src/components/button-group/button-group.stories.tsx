import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlignCenter, AlignLeft, AlignRight, GitBranch, Minus, Plus } from "lucide-react";
import { Button } from "../button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

const meta: Meta<typeof ButtonGroup> = {
  title: "Primitives/ButtonGroup",
  component: ButtonGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <ButtonGroup aria-label="Text alignment">
        <Button variant="outline" size="icon" aria-label="Align left">
          <AlignLeft className="size-4" />
        </Button>
        <Button variant="outline" size="icon" aria-label="Align center">
          <AlignCenter className="size-4" />
        </Button>
        <Button variant="outline" size="icon" aria-label="Align right">
          <AlignRight className="size-4" />
        </Button>
      </ButtonGroup>

      <ButtonGroup aria-label="Branch controls">
        <ButtonGroupText>
          <GitBranch aria-hidden="true" />
          main
        </ButtonGroupText>
        <ButtonGroupSeparator />
        <Button variant="outline">Sync</Button>
        <Button variant="outline">PR</Button>
      </ButtonGroup>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <ButtonGroup orientation="vertical" aria-label="Zoom controls">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <Plus className="size-4" />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <Minus className="size-4" />
      </Button>
    </ButtonGroup>
  ),
};
