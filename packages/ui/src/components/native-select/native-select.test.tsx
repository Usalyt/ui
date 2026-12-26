import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "./native-select";

describe("NativeSelect Primitive Component", () => {
  it("renders native select with options and optgroups and handles selection", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <NativeSelect aria-label="Deployment region" defaultValue="us-east" onChange={onChange}>
        <NativeSelectOptGroup label="Americas">
          <NativeSelectOption value="us-east">US East</NativeSelectOption>
          <NativeSelectOption value="us-west">US West</NativeSelectOption>
        </NativeSelectOptGroup>
        <NativeSelectOptGroup label="Europe">
          <NativeSelectOption value="eu-central">EU Central</NativeSelectOption>
        </NativeSelectOptGroup>
      </NativeSelect>,
    );

    const select = screen.getByRole("combobox", { name: "Deployment region" });
    expect(select).toHaveValue("us-east");

    await user.selectOptions(select, "eu-central");
    expect(select).toHaveValue("eu-central");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("applies size variants, invalid state, disabled state, and ref forwarding", () => {
    const ref = createRef<HTMLSelectElement>();
    render(
      <NativeSelect ref={ref} aria-label="Plan" size="lg" invalid disabled>
        <NativeSelectOption value="pro">Pro</NativeSelectOption>
      </NativeSelect>,
    );

    const select = screen.getByRole("combobox", { name: "Plan" });
    const wrapper = select.closest('[data-slot="native-select-wrapper"]');
    expect(ref.current).toBe(select);
    expect(select).toBeDisabled();
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAttribute("data-size", "lg");
    expect(select).toHaveClass("h-10");
    expect(wrapper).toHaveClass("opacity-50");
    expect(select.className).not.toContain("disabled:opacity-50");
  });

  it("renders listbox layout without chevron icon for multiple or htmlSize > 1", () => {
    const { container } = render(
      <>
        <NativeSelect aria-label="Multi regions" multiple>
          <NativeSelectOption value="us">US</NativeSelectOption>
          <NativeSelectOption value="eu">EU</NativeSelectOption>
        </NativeSelect>
        <NativeSelect aria-label="Visible rows" htmlSize={4}>
          <NativeSelectOption value="a">Alpha</NativeSelectOption>
          <NativeSelectOption value="b">Beta</NativeSelectOption>
        </NativeSelect>
      </>,
    );

    const multi = screen.getByRole("listbox", { name: "Multi regions" });
    const sized = screen.getByRole("listbox", { name: "Visible rows" });
    expect(multi).toHaveClass("h-auto", "py-1.5", "pr-3");
    expect(sized).toHaveClass("h-auto", "py-1.5", "pr-3");
    expect(container.querySelectorAll('[data-slot="native-select-icon"]')).toHaveLength(0);
  });
});
