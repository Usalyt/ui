import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { MatrixText } from "./matrix-text";

const meta: Meta<typeof MatrixText> = {
  title: "Motion/MatrixText",
  component: MatrixText,
  tags: ["autodocs"],
  argTypes: {
    text: { control: "text" },
    trigger: {
      control: "select",
      options: ["mount", "hover", "manual"],
    },
    duration: { control: { type: "number", min: 0, max: 2000, step: 50 } },
    as: {
      control: "select",
      options: ["span", "p", "h1", "h2", "h3"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const MountReveal: Story = {
  args: {
    text: "USALYT OS 04 // READY",
    as: "h2",
    trigger: "mount",
    duration: 700,
    className: "text-subheading font-medium text-foreground",
  },
};

export const HoverTrigger: Story = {
  args: {
    text: "HOVER TO DECODE TELEMETRY",
    as: "p",
    trigger: "hover",
    duration: 550,
    className: "cursor-pointer text-body-sm text-foreground",
  },
};

export const ManualTrigger: Story = {
  render: () => {
    const [active, setActive] = React.useState(false);

    return (
      <div className="flex flex-col items-start gap-4 rounded-lg border border-border bg-surface-raised p-6">
        <MatrixText
          text="DOT MATRIX SEQUENCE // 104.8 MHZ"
          as="h3"
          trigger="manual"
          active={active}
          duration={750}
          onComplete={() => setActive(false)}
          className="text-body-lg text-foreground"
        />
        <button
          type="button"
          onClick={() => setActive(true)}
          className="rounded-sm border border-border bg-primary px-3 py-1.5 text-caption font-medium text-primary-foreground hover:bg-primary/90"
        >
          Trigger Decode
        </button>
      </div>
    );
  },
};
