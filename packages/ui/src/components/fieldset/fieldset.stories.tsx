import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field, FieldControl, FieldLabel } from "../field";
import { Fieldset, FieldsetLegend } from "./fieldset";

const meta: Meta<typeof Fieldset> = {
  title: "Primitives/Fieldset",
  component: Fieldset,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <Fieldset>
        <FieldsetLegend>Billing Information</FieldsetLegend>
        <Field name="company">
          <FieldLabel>Company</FieldLabel>
          <FieldControl placeholder="Usalyt Systems Inc." />
        </Field>
        <Field name="tax-id">
          <FieldLabel>Tax ID</FieldLabel>
          <FieldControl placeholder="US-00-0000000" />
        </Field>
      </Fieldset>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-full max-w-md">
      <Fieldset disabled>
        <FieldsetLegend>Hardware Telemetry</FieldsetLegend>
        <Field name="serial">
          <FieldLabel>Serial Number</FieldLabel>
          <FieldControl defaultValue="TP7-0042-BRN" />
        </Field>
      </Fieldset>
    </div>
  ),
};
