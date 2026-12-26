import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  PromptInput,
  PromptInputAttachment,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from "./prompt-input";

describe("PromptInput Primitive Component", () => {
  it("submits on Enter and inserts newline on Shift+Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <PromptInput onSubmit={onSubmit}>
        <PromptInputTextarea aria-label="Prompt" placeholder="Ask Usalyt..." />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputAttachment name="spec.md" meta="12 KB" />
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>,
    );

    const textarea = screen.getByRole("textbox", { name: "Prompt" });
    await user.type(textarea, "Line one{Shift>}{Enter}{/Shift}Line two");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(textarea).toHaveValue("Line one\nLine two");

    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toBe("Line one\nLine two");
  });

  it("handles streaming stop action, attachment removal, disabled state, and ref forwarding", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    const onRemove = vi.fn();
    const formRef = createRef<HTMLFormElement>();
    const textareaRef = createRef<HTMLTextAreaElement>();

    const { rerender } = render(
      <PromptInput ref={formRef} status="streaming" onStop={onStop}>
        <PromptInputTextarea ref={textareaRef} aria-label="Prompt" />
        <PromptInputToolbar>
          <PromptInputTools>
            <PromptInputAttachment name="trace.json" onRemove={onRemove} />
          </PromptInputTools>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>,
    );

    expect(formRef.current).toBeInstanceOf(HTMLFormElement);
    expect(textareaRef.current).toBeInstanceOf(HTMLTextAreaElement);

    await user.click(screen.getByRole("button", { name: /remove trace\.json/i }));
    expect(onRemove).toHaveBeenCalledTimes(1);

    const stopBtn = screen.getByRole("button", { name: /stop generating/i });
    await user.click(stopBtn);
    expect(onStop).toHaveBeenCalledTimes(1);

    rerender(
      <PromptInput status="disabled">
        <PromptInputTextarea aria-label="Prompt" />
        <PromptInputToolbar>
          <PromptInputSubmit />
        </PromptInputToolbar>
      </PromptInput>,
    );

    expect(screen.getByRole("button", { name: /send prompt/i })).toBeDisabled();
  });
});
