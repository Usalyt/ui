import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "../checkbox";
import { CheckboxGroup } from "./checkbox-group";

const meta: Meta<typeof CheckboxGroup> = {
  title: "Primitives/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <CheckboxGroup defaultValue={["email", "webhook"]} aria-label="Alert channels">
      <label htmlFor="cb-email" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-email" value="email" />
        Email notifications
      </label>
      <label htmlFor="cb-webhook" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-webhook" value="webhook" />
        Webhook delivery
      </label>
      <label htmlFor="cb-sms" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-sms" value="sms" />
        SMS escalation
      </label>
    </CheckboxGroup>
  ),
};

export const WithSelectAll: Story = {
  render: () => {
    const allValues = ["cpu", "memory", "disk"];
    return (
      <CheckboxGroup defaultValue={["cpu"]} allValues={allValues} aria-label="Telemetry metrics">
        <label
          htmlFor="cb-all"
          className="flex items-center gap-2 text-sm font-medium text-foreground"
        >
          <Checkbox id="cb-all" parent />
          Select all telemetry
        </label>
        <div className="ml-6 flex flex-col gap-2">
          <label htmlFor="cb-cpu" className="flex items-center gap-2 text-sm text-muted-foreground">
            <Checkbox id="cb-cpu" value="cpu" />
            CPU Load
          </label>
          <label
            htmlFor="cb-memory"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Checkbox id="cb-memory" value="memory" />
            Memory Usage
          </label>
          <label
            htmlFor="cb-disk"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Checkbox id="cb-disk" value="disk" />
            Disk I/O
          </label>
        </div>
      </CheckboxGroup>
    );
  },
};

export const Horizontal: Story = {
  render: () => (
    <CheckboxGroup orientation="horizontal" defaultValue={["read"]} aria-label="Permissions">
      <label htmlFor="cb-read" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-read" value="read" />
        Read
      </label>
      <label htmlFor="cb-write" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-write" value="write" />
        Write
      </label>
      <label htmlFor="cb-admin" className="flex items-center gap-2 text-sm text-foreground">
        <Checkbox id="cb-admin" value="admin" />
        Admin
      </label>
    </CheckboxGroup>
  ),
};
