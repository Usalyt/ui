import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AiChatWorkspace } from "./ai-chat-workspace";

describe("AiChatWorkspace", () => {
  it("renders model header readout, LED status, initial trace, code block, and prompt composer", () => {
    render(<AiChatWorkspace />);

    expect(screen.getByLabelText(/Active model/i)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/READY/i);
    expect(screen.getByText(/Execution trace/i)).toBeInTheDocument();
    expect(screen.getByText(/widget-panel\.tsx/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Ask the workspace agent/i)).toBeInTheDocument();
  });

  it("submits a new prompt and appends user message and assistant response", () => {
    const onSendMessage = vi.fn();
    render(<AiChatWorkspace onSendMessage={onSendMessage} />);

    const textarea = screen.getByPlaceholderText(/Ask the workspace agent/i);
    fireEvent.change(textarea, { target: { value: "Audit contrast tokens for Nothing preset" } });
    fireEvent.click(screen.getByRole("button", { name: /Send prompt/i }));

    expect(onSendMessage).toHaveBeenCalledWith(
      "Audit contrast tokens for Nothing preset",
      expect.any(String),
    );
    expect(screen.getByText("Audit contrast tokens for Nothing preset")).toBeInTheDocument();
  });

  it("allows clearing the session to reveal the empty state", () => {
    render(<AiChatWorkspace />);

    fireEvent.click(screen.getByRole("button", { name: /Clear session/i }));
    expect(screen.getByText(/Workspace ready/i)).toBeInTheDocument();
  });
});
