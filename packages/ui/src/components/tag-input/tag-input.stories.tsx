import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { TagInput } from "./tag-input";

const meta: Meta<typeof TagInput> = {
  title: "Primitives/TagInput",
  component: TagInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [tags, setTags] = React.useState(["braun", "tailwind-v4", "base-ui"]);

    return (
      <div className="w-full max-w-md space-y-2">
        <TagInput
          value={tags}
          onValueChange={setTags}
          maxTags={6}
          aria-label="Component tags"
          placeholder="Type and press Enter or comma..."
        />
        <p className="font-mono text-xs text-muted-foreground tabular-nums">
          {tags.length} / 6 tags
        </p>
      </div>
    );
  },
};
