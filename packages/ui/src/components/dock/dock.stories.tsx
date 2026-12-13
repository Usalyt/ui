import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Compass, Home, Layers, Search, Settings, Terminal } from "lucide-react";
import { Dock, DockItem, DockSeparator } from "./dock";

const meta: Meta<typeof Dock> = {
  title: "Motion/Dock",
  component: Dock,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "floating", "minimal"],
    },
    orientation: {
      control: "select",
      options: ["horizontal", "vertical"],
    },
    magnification: { control: { type: "number", min: 1, max: 2, step: 0.05 } },
    distance: { control: { type: "number", min: 40, max: 240, step: 10 } },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const HorizontalRail: Story = {
  render: (args) => {
    const [active, setActive] = React.useState("home");

    return (
      <div className="flex min-h-32 items-end justify-center p-6">
        <Dock {...args} aria-label="Workspace dock">
          <DockItem
            label="Home"
            showTooltip
            active={active === "home"}
            onClick={() => setActive("home")}
          >
            <Home className="h-4 w-4" />
          </DockItem>
          <DockItem
            label="Explore"
            showTooltip
            active={active === "explore"}
            onClick={() => setActive("explore")}
          >
            <Compass className="h-4 w-4" />
          </DockItem>
          <DockItem
            label="Layers"
            showTooltip
            active={active === "layers"}
            onClick={() => setActive("layers")}
          >
            <Layers className="h-4 w-4" />
          </DockItem>
          <DockItem
            label="Search"
            showTooltip
            active={active === "search"}
            onClick={() => setActive("search")}
          >
            <Search className="h-4 w-4" />
          </DockItem>
          <DockSeparator />
          <DockItem
            label="Console"
            showTooltip
            active={active === "console"}
            onClick={() => setActive("console")}
          >
            <Terminal className="h-4 w-4" />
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
      </div>
    );
  },
};

export const VerticalRail: Story = {
  render: () => (
    <div className="flex min-h-72 items-center justify-start p-6">
      <Dock orientation="vertical" variant="floating" aria-label="Tool rail">
        <DockItem label="Home" showTooltip active>
          <Home className="h-4 w-4" />
        </DockItem>
        <DockItem label="Layers" showTooltip>
          <Layers className="h-4 w-4" />
        </DockItem>
        <DockSeparator />
        <DockItem label="Settings" showTooltip>
          <Settings className="h-4 w-4" />
        </DockItem>
      </Dock>
    </div>
  ),
};

export const MinimalVariant: Story = {
  render: () => (
    <div className="flex min-h-28 items-end justify-center p-6">
      <Dock variant="minimal" magnification={1.25} aria-label="Compact dock">
        <DockItem label="Home" size="sm" active>
          <Home className="h-3.5 w-3.5" />
        </DockItem>
        <DockItem label="Search" size="sm">
          <Search className="h-3.5 w-3.5" />
        </DockItem>
        <DockItem label="Terminal" size="sm">
          <Terminal className="h-3.5 w-3.5" />
        </DockItem>
      </Dock>
    </div>
  ),
};
