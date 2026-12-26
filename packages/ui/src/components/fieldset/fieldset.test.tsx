import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Fieldset, FieldsetLegend } from "./fieldset";

describe("Fieldset Primitive Component", () => {
  it("renders a fieldset group labeled by FieldsetLegend", () => {
    render(
      <Fieldset>
        <FieldsetLegend>Billing Details</FieldsetLegend>
        <input aria-label="Company" />
      </Fieldset>,
    );

    const group = screen.getByRole("group", { name: "Billing Details" });
    expect(group).toBeInTheDocument();
    expect(group.tagName).toBe("FIELDSET");
    expect(screen.getByLabelText("Company")).toBeInTheDocument();
  });

  it("disables nested controls when disabled prop is set", () => {
    render(
      <Fieldset disabled>
        <FieldsetLegend>Read-only Settings</FieldsetLegend>
        <input aria-label="Region" />
      </Fieldset>,
    );

    expect(screen.getByLabelText("Region")).toBeDisabled();
  });

  it("forwards refs and merges custom classNames", () => {
    const fieldsetRef = createRef<HTMLElement>();
    const legendRef = createRef<HTMLDivElement>();

    render(
      <Fieldset ref={fieldsetRef} className="custom-fieldset">
        <FieldsetLegend ref={legendRef} className="custom-legend">
          Notifications
        </FieldsetLegend>
      </Fieldset>,
    );

    expect(fieldsetRef.current).toBeInstanceOf(HTMLFieldSetElement);
    expect(fieldsetRef.current).toHaveClass("custom-fieldset");
    expect(legendRef.current).toBeInstanceOf(HTMLDivElement);
    expect(legendRef.current).toHaveClass("custom-legend");
  });

  it("supports function className callbacks on Fieldset and FieldsetLegend", () => {
    const fieldsetRef = createRef<HTMLElement>();
    const legendRef = createRef<HTMLDivElement>();

    render(
      <Fieldset
        ref={fieldsetRef}
        disabled
        className={(state) => (state.disabled ? "fn-fieldset-disabled" : "fn-fieldset-enabled")}
      >
        <FieldsetLegend
          ref={legendRef}
          className={(state) => (state.disabled ? "fn-legend-disabled" : "fn-legend-enabled")}
        >
          Locked Section
        </FieldsetLegend>
      </Fieldset>,
    );

    expect(fieldsetRef.current).toHaveClass("fn-fieldset-disabled");
    expect(legendRef.current).toHaveClass("fn-legend-disabled");
  });
});
