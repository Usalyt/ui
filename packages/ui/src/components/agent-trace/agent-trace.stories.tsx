import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AgentTrace,
  AgentTraceContent,
  AgentTraceHeader,
  AgentTraceStep,
  AgentTraceToolCall,
} from "./agent-trace";

const meta: Meta<typeof AgentTrace> = {
  title: "Primitives/AgentTrace",
  component: AgentTrace,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-2xl">
      <AgentTrace>
        <AgentTraceHeader
          title="Design System Audit"
          status="complete"
          duration={1840}
          stepCount={3}
        />
        <AgentTraceStep title="Inspect theme tokens" status="complete" duration={420} defaultOpen>
          <AgentTraceContent>
            <p className="m-0">
              Verified WCAG AA foreground ink pairings across light and dark modes.
            </p>
            <AgentTraceToolCall
              name="read_file"
              status="complete"
              duration={64}
              input={{ path: "packages/ui/styles/theme.css", lines: "1-120" }}
              output="24 semantic color tokens verified (>= 4.5:1 contrast)"
              defaultOpen
            />
          </AgentTraceContent>
        </AgentTraceStep>
        <AgentTraceStep title="Run unit test suite" status="running" duration="1.12s">
          <AgentTraceContent>
            <AgentTraceToolCall
              name="vitest_run"
              status="running"
              input={{ target: "packages/ui/src/components/**" }}
            />
          </AgentTraceContent>
        </AgentTraceStep>
        <AgentTraceStep title="Publish registry manifest" status="pending" />
      </AgentTrace>
    </div>
  ),
};
