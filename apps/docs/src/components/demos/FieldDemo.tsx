import * as React from "react";
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "@usalyt/ui";

export function FieldDemo() {
  return (
    <div className="w-full max-w-sm">
      <Field
        name="workspace-slug"
        validationMode="onBlur"
        validate={(value) => {
          const text = String(value ?? "").trim();
          if (text.length < 3) return "Slug must be at least 3 characters.";
          if (!/^[a-z0-9-]+$/.test(text))
            return "Use lowercase letters, numbers, and hyphens only.";
          return null;
        }}
      >
        <FieldLabel>Workspace slug</FieldLabel>
        <FieldControl placeholder="usalyt-core" />
        <FieldDescription>
          Lowercase identifier used in CLI and MCP project config.
        </FieldDescription>
        <FieldError />
      </Field>
    </div>
  );
}
