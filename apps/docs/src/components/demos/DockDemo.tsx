import * as React from "react";
import { Activity, Cpu, Folder, Settings, Terminal } from "lucide-react";
import { Dock, DockItem, DockSeparator } from "@usalyt/ui";

export function DockDemo() {
  const [active, setActive] = React.useState("terminal");

  return (
    <Dock aria-label="Workspace dock">
      <DockItem
        label="Terminal"
        showTooltip
        active={active === "terminal"}
        onClick={() => setActive("terminal")}
      >
        <Terminal className="h-4 w-4" />
      </DockItem>
      <DockItem
        label="Telemetry"
        showTooltip
        active={active === "telemetry"}
        onClick={() => setActive("telemetry")}
      >
        <Activity className="h-4 w-4" />
      </DockItem>
      <DockItem
        label="Hardware"
        showTooltip
        active={active === "hardware"}
        onClick={() => setActive("hardware")}
      >
        <Cpu className="h-4 w-4" />
      </DockItem>
      <DockSeparator />
      <DockItem
        label="Files"
        showTooltip
        active={active === "files"}
        onClick={() => setActive("files")}
      >
        <Folder className="h-4 w-4" />
      </DockItem>
      <DockItem
        label="Settings"
        showTooltip
        active={active === "settings"}
        onClick={() => setActive("settings")}
      >
        <Settings className="h-4 w-4" />
      </DockItem>
    </Dock>
  );
}
