import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldValidity,
} from "./field";

const meta: Meta<typeof Field> = {
  title: "Primitives/Field",
  component: Field,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Field name="email">
        <FieldLabel>Work email</FieldLabel>
        <FieldControl type="email" placeholder="alex@usalyt.dev" />
        <FieldDescription>Deployment summaries will be delivered here.</FieldDescription>
      </Field>
    </div>
  ),
};

export const WithValidation: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Field
        name="workspace"
        validationMode="onBlur"
        validate={(val) =>
          String(val ?? "").trim().length < 3
            ? "Workspace slug must be at least 3 characters."
            : null
        }
      >
        <FieldLabel>Workspace slug</FieldLabel>
        <FieldControl required placeholder="braun-studio" />
        <FieldDescription>Lowercase letters and hyphens only.</FieldDescription>
        <FieldError />
        <FieldValidity>
          {(state) =>
            state.validity.valid === true ? (
              <span className="text-xs text-pulse-green-foreground">Valid workspace slug.</span>
            ) : null
          }
        </FieldValidity>
      </Field>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Field disabled name="region">
        <FieldLabel>Region</FieldLabel>
        <FieldControl defaultValue="eu-central-1" />
        <FieldDescription>Managed by organization policy.</FieldDescription>
      </Field>
    </div>
  ),
};
