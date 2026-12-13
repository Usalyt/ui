import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Reveal, RevealGroup } from "./reveal";

const meta: Meta<typeof Reveal> = {
  title: "Motion/Reveal",
  component: Reveal,
  tags: ["autodocs"],
  argTypes: {
    direction: {
      control: "select",
      options: ["up", "down", "left", "right", "none"],
    },
    delay: { control: { type: "number", min: 0, max: 1000, step: 50 } },
    duration: { control: { type: "number", min: 0, max: 1200, step: 50 } },
    distance: { control: { type: "number", min: 0, max: 64, step: 4 } },
    once: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    direction: "up",
    distance: 16,
    duration: 450,
    once: true,
    children: (
      <div className="rounded-lg border border-border bg-surface-raised p-6 shadow-sm">
        <p className="text-label uppercase tracking-wider text-muted-foreground">Module 01</p>
        <p className="mt-1 text-body-sm text-foreground">
          Restrained Braun entrance driven by IntersectionObserver and CSS transitions.
        </p>
      </div>
    ),
  },
};

export const StaggeredGroup: Story = {
  render: () => (
    <RevealGroup
      stagger={80}
      direction="up"
      distance={20}
      className="grid max-w-2xl grid-cols-3 gap-4"
    >
      {["Oscillator", "Filter", "Envelope", "Clock", "Mixer", "Output"].map((moduleName, idx) => (
        <Reveal key={moduleName}>
          <div className="rounded-md border border-border bg-surface-raised p-4 shadow-sm">
            <div className="font-mono text-micro text-muted-foreground">0{idx + 1}</div>
            <div className="mt-1 text-body-sm font-medium text-foreground">{moduleName}</div>
          </div>
        </Reveal>
      ))}
    </RevealGroup>
  ),
};

export const DirectionalEntrances: Story = {
  render: () => (
    <div className="grid max-w-xl grid-cols-2 gap-4">
      {(["up", "down", "left", "right"] as const).map((dir) => (
        <Reveal key={dir} direction={dir} distance={24}>
          <div className="rounded-md border border-border bg-surface-raised p-4 text-center font-mono text-caption uppercase text-foreground">
            direction=&quot;{dir}&quot;
          </div>
        </Reveal>
      ))}
    </div>
  ),
};
