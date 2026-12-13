import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "../checkbox";
import { CheckboxGroup } from "./checkbox-group";

describe("CheckboxGroup Primitive Component", () => {
  it("renders checkboxes and updates uncontrolled selection", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <CheckboxGroup defaultValue={["email"]} onValueChange={onValueChange}>
        <label htmlFor="test-cb-email">
          <Checkbox id="test-cb-email" value="email" /> Email
        </label>
        <label htmlFor="test-cb-sms">
          <Checkbox id="test-cb-sms" value="sms" /> SMS
        </label>
      </CheckboxGroup>,
    );

    const emailBox = screen.getByRole("checkbox", { name: "Email" });
    const smsBox = screen.getByRole("checkbox", { name: "SMS" });

    expect(emailBox).toHaveAttribute("aria-checked", "true");
    expect(smsBox).toHaveAttribute("aria-checked", "false");

    await user.click(smsBox);

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toEqual(["email", "sms"]);
    expect(smsBox).toHaveAttribute("aria-checked", "true");
  });

  it("supports controlled value updates", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    const { rerender } = render(
      <CheckboxGroup value={["alerts"]} onValueChange={onValueChange}>
        <Checkbox value="alerts" aria-label="Alerts" />
        <Checkbox value="digest" aria-label="Digest" />
      </CheckboxGroup>,
    );

    const alertsBox = screen.getByRole("checkbox", { name: "Alerts" });
    const digestBox = screen.getByRole("checkbox", { name: "Digest" });

    expect(alertsBox).toHaveAttribute("aria-checked", "true");
    expect(digestBox).toHaveAttribute("aria-checked", "false");

    await user.click(digestBox);
    expect(onValueChange.mock.calls[0][0]).toEqual(["alerts", "digest"]);

    rerender(
      <CheckboxGroup value={["alerts", "digest"]} onValueChange={onValueChange}>
        <Checkbox value="alerts" aria-label="Alerts" />
        <Checkbox value="digest" aria-label="Digest" />
      </CheckboxGroup>,
    );
    expect(digestBox).toHaveAttribute("aria-checked", "true");
  });

  it("supports parent select-all checkbox via allValues", async () => {
    const user = userEvent.setup();
    const allValues = ["cpu", "memory"];

    render(
      <CheckboxGroup defaultValue={["cpu"]} allValues={allValues}>
        <Checkbox parent aria-label="All Telemetry" />
        <Checkbox value="cpu" aria-label="CPU" />
        <Checkbox value="memory" aria-label="Memory" />
      </CheckboxGroup>,
    );

    const parentBox = screen.getByRole("checkbox", { name: "All Telemetry" });
    const cpuBox = screen.getByRole("checkbox", { name: "CPU" });
    const memoryBox = screen.getByRole("checkbox", { name: "Memory" });

    expect(parentBox).toHaveAttribute("aria-checked", "mixed");

    await user.click(parentBox);
    expect(parentBox).toHaveAttribute("aria-checked", "true");
    expect(cpuBox).toHaveAttribute("aria-checked", "true");
    expect(memoryBox).toHaveAttribute("aria-checked", "true");
  });

  it("propagates disabled state to nested checkboxes", () => {
    render(
      <CheckboxGroup disabled defaultValue={["logs"]}>
        <Checkbox value="logs" aria-label="Logs" />
      </CheckboxGroup>,
    );

    expect(screen.getByRole("checkbox", { name: "Logs" })).toHaveAttribute("aria-disabled", "true");
  });

  it("supports horizontal orientation and ref forwarding", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <CheckboxGroup ref={ref} orientation="horizontal" className="custom-group">
        <Checkbox value="a" aria-label="Option A" />
      </CheckboxGroup>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current).toHaveClass("custom-group", "flex-row");
  });

  it("supports function className callback on CheckboxGroup", () => {
    const ref = createRef<HTMLDivElement>();

    render(
      <CheckboxGroup
        ref={ref}
        disabled
        className={(state) => (state.disabled ? "fn-group-disabled" : "fn-group-enabled")}
      >
        <Checkbox value="a" aria-label="Option A" />
      </CheckboxGroup>,
    );

    expect(ref.current).toHaveClass("fn-group-disabled", "flex-col");
  });
});
