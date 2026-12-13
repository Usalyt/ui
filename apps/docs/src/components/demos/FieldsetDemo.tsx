import * as React from "react";
import { Field, FieldControl, FieldLabel, Fieldset, FieldsetLegend } from "@usalyt/ui";

export function FieldsetDemo() {
  return (
    <Fieldset className="w-full max-w-sm">
      <FieldsetLegend>Deployment Region</FieldsetLegend>
      <Field name="cluster">
        <FieldLabel>Primary cluster</FieldLabel>
        <FieldControl defaultValue="eu-west-1" />
      </Field>
      <Field name="failover">
        <FieldLabel>Failover cluster</FieldLabel>
        <FieldControl defaultValue="us-east-1" />
      </Field>
    </Fieldset>
  );
}
