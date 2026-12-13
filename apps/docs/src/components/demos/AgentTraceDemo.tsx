import * as React from "react";
import {
  AgentTrace,
  AgentTraceContent,
  AgentTraceHeader,
  AgentTraceStep,
  AgentTraceToolCall,
} from "@usalyt/ui";

export function AgentTraceDemo() {
  return (
    <AgentTrace className="w-full max-w-xl">
      <AgentTraceHeader
        title="Apply Nothing preset"
        status="complete"
        duration="420ms"
        stepCount={2}
      />
      <AgentTraceContent>
        <AgentTraceStep title="Inspect workspace configuration" status="complete" duration="110ms">
          <AgentTraceToolCall
            name="inspect_project"
            status="complete"
            duration="92ms"
            input={{ cwd: "/workspace/app" }}
            output={{ preset: "graphite", rsc: true, installedCount: 14 }}
          />
        </AgentTraceStep>
        <AgentTraceStep
          title="Generate calibrated theme tokens"
          status="complete"
          duration="310ms"
          defaultOpen
        >
          <AgentTraceToolCall
            name="generate_theme_css"
            status="complete"
            duration="280ms"
            input={{ preset: "nothing", displayFont: "doto" }}
            output={{ contrastAA: true, command: "npx usalyt theme apply --preset nothing" }}
            defaultOpen
          />
        </AgentTraceStep>
      </AgentTraceContent>
    </AgentTrace>
  );
}
