import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { OnboardingWizard } from "./onboarding-wizard";

describe("OnboardingWizard", () => {
  it("validates required workspace details before advancing to step 2", () => {
    render(<OnboardingWizard />);

    expect(screen.getByText("Workspace")).toBeInTheDocument();
    expect(screen.getByText("System Preset")).toBeInTheDocument();
    expect(screen.getByText("Review")).toBeInTheDocument();

    // Try advancing without workspace name
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Workspace name is required/i);
    expect(screen.getByLabelText(/Workspace name/i)).toHaveAttribute("aria-invalid", "true");
  });

  it("navigates across all steps (Next, Back, Complete) and emits onboarding payload", () => {
    const onComplete = vi.fn();
    render(<OnboardingWizard onComplete={onComplete} />);

    // Step 1
    fireEvent.change(screen.getByLabelText(/Workspace name/i), {
      target: { value: "Braun Lab" },
    });
    fireEvent.change(screen.getByLabelText(/Team size/i), {
      target: { value: "11-50" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));

    // Step 2
    expect(screen.getByLabelText(/Design preset/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Design preset/i), {
      target: { value: "nothing" },
    });

    // Test Back navigation preserves state
    fireEvent.click(screen.getByRole("button", { name: /Back/i }));
    expect(screen.getByLabelText(/Workspace name/i)).toHaveValue("Braun Lab");
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByLabelText(/Design preset/i)).toHaveValue("nothing");

    // Advance to Step 3 (Review)
    fireEvent.click(screen.getByRole("button", { name: /Continue/i }));
    expect(screen.getByText("Braun Lab")).toBeInTheDocument();
    expect(screen.getByText(/braun-lab/i)).toBeInTheDocument();

    // Complete setup
    fireEvent.click(screen.getByRole("button", { name: /Complete setup/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0]?.[0]).toMatchObject({
      workspaceName: "Braun Lab",
      workspaceSlug: "braun-lab",
      teamSize: "11-50",
      preset: "nothing",
    });
    expect(screen.getByText(/Workspace provisioned/i)).toBeInTheDocument();
  });

  it("preserves trailing hyphens while typing custom slug and normalizes on blur", () => {
    render(<OnboardingWizard />);

    fireEvent.change(screen.getByLabelText(/Workspace name/i), {
      target: { value: "Braun" },
    });

    const slugInput = screen.getByLabelText(/Workspace slug/i);
    fireEvent.change(slugInput, { target: { value: "braun-" } });
    expect(slugInput).toHaveValue("braun-");

    fireEvent.change(slugInput, { target: { value: "braun-lab-" } });
    expect(slugInput).toHaveValue("braun-lab-");

    fireEvent.blur(slugInput);
    expect(slugInput).toHaveValue("braun-lab");
  });
});
