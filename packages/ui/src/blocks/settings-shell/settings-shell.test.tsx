import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { SettingsShell } from "./settings-shell";

describe("SettingsShell", () => {
  it("renders all four settings sections and switches panels via tabs", () => {
    render(<SettingsShell />);

    expect(screen.getByRole("tab", { name: /Profile/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Appearance/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Notifications/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Danger Zone/i })).toBeInTheDocument();

    // Profile panel visible initially
    expect(screen.getByLabelText(/Display name/i)).toBeInTheDocument();

    // Switch to Notifications
    fireEvent.click(screen.getByRole("tab", { name: /Notifications/i }));
    expect(screen.getByRole("switch", { name: /Deployment alerts/i })).toBeInTheDocument();

    // Switch to Appearance
    fireEvent.click(screen.getByRole("tab", { name: /Appearance/i }));
    expect(screen.getByLabelText(/Visual preset/i)).toBeInTheDocument();

    // Switch to Danger Zone
    fireEvent.click(screen.getByRole("tab", { name: /Danger Zone/i }));
    expect(screen.getByRole("button", { name: /Delete workspace/i })).toBeInTheDocument();
  });

  it("submits profile updates and announces save feedback", () => {
    const onSave = vi.fn();
    render(<SettingsShell onSave={onSave} />);

    const nameInput = screen.getByLabelText(/Display name/i);
    fireEvent.change(nameInput, { target: { value: "Dieter Rams" } });
    fireEvent.click(screen.getByRole("button", { name: /Save changes/i }));

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0]?.[0]).toMatchObject({ displayName: "Dieter Rams" });
    expect(screen.getByRole("status")).toHaveTextContent(/Settings saved/i);
  });

  it("toggles notification switches and handles two-step danger confirmation", () => {
    const onDeleteWorkspace = vi.fn();
    render(<SettingsShell onDeleteWorkspace={onDeleteWorkspace} />);

    fireEvent.click(screen.getByRole("tab", { name: /Notifications/i }));
    const deploySwitch = screen.getByRole("switch", { name: /Deployment alerts/i });
    const initialChecked = deploySwitch.getAttribute("aria-checked");
    fireEvent.click(deploySwitch);
    expect(deploySwitch).toHaveAttribute(
      "aria-checked",
      initialChecked === "true" ? "false" : "true",
    );

    fireEvent.click(screen.getByRole("tab", { name: /Danger Zone/i }));
    fireEvent.click(screen.getByRole("button", { name: /Delete workspace/i }));
    const confirmBtn = screen.getByRole("button", { name: /Confirm permanent deletion/i });
    fireEvent.click(confirmBtn);
    expect(onDeleteWorkspace).toHaveBeenCalledTimes(1);
  });
});
