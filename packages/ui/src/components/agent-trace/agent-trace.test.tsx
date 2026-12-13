import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  AgentTrace,
  AgentTraceContent,
  AgentTraceHeader,
  AgentTraceStep,
  AgentTraceToolCall,
} from "./agent-trace";

describe("AgentTrace Primitive Component", () => {
  it("renders trace header, status badges, durations, and toggles collapsible steps & tool calls", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();

    render(
      <AgentTrace ref={ref}>
        <AgentTraceHeader title="Execution Trace" status="complete" duration={1420} stepCount={2} />
        <AgentTraceStep title="Analyze workspace" status="complete" duration={320}>
          <AgentTraceContent>
            <p>Scanned 11 primitive specifications.</p>
            <AgentTraceToolCall
              name="read_file"
              status="complete"
              duration={45}
              input={{ path: "packages/ui/src/index.ts" }}
              output="42 exports found"
            />
          </AgentTraceContent>
        </AgentTraceStep>
        <AgentTraceStep title="Run test suite" status="running" duration="running" defaultOpen>
          <AgentTraceContent>
            <p>Executing vitest runner...</p>
          </AgentTraceContent>
        </AgentTraceStep>
      </AgentTrace>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByText("Execution Trace")).toBeInTheDocument();
    expect(screen.getByText("1.42s")).toBeInTheDocument();
    expect(screen.getByText("320ms")).toBeInTheDocument();

    // Second step is open by default
    expect(screen.getByText("Executing vitest runner...")).toBeInTheDocument();

    // First step is collapsed by default; click to expand
    const analyzeStepBtn = screen.getByRole("button", { name: /analyze workspace/i });
    expect(analyzeStepBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(analyzeStepBtn);
    expect(analyzeStepBtn).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findByText("Scanned 11 primitive specifications.")).toBeInTheDocument();

    // Expand nested tool call
    const toolBtn = screen.getByRole("button", { name: /read_file/i });
    await user.click(toolBtn);
    expect(await screen.findByText(/packages\/ui\/src\/index\.ts/)).toBeInTheDocument();
    expect(screen.getByText("42 exports found")).toBeInTheDocument();
  });

  it("renders non-expandable steps and tool calls as static rows without interactive buttons", () => {
    render(
      <AgentTrace>
        <AgentTraceStep title="Queued step" status="pending" />
        <AgentTraceStep title="Failed step" status="error" duration={88} />
        <AgentTraceStep title="Tool wrapper" status="complete" defaultOpen>
          <AgentTraceContent>
            <AgentTraceToolCall name="ping_health" status="complete" duration={12} />
          </AgentTraceContent>
        </AgentTraceStep>
      </AgentTrace>,
    );

    expect(screen.getByText("PENDING")).toBeInTheDocument();
    expect(screen.getByText("ERROR")).toBeInTheDocument();
    expect(screen.getByText("88ms")).toBeInTheDocument();
    expect(screen.getByText("ping_health")).toBeInTheDocument();
    expect(screen.getByText("12ms")).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: /queued step/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /failed step/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /ping_health/i })).not.toBeInTheDocument();
  });
});
