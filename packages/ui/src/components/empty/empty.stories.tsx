import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderOpen, Plus } from "lucide-react";
import { Button } from "../button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./empty";

const meta: Meta<typeof Empty> = {
  title: "Primitives/Empty",
  component: Empty,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpen aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Create a workspace to organize components, themes, and telemetry streams.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex items-center gap-2">
          <Button>
            <Plus className="size-4" aria-hidden="true" />
            Create Project
          </Button>
          <Button variant="outline">Import Template</Button>
        </div>
      </EmptyContent>
    </Empty>
  ),
};
