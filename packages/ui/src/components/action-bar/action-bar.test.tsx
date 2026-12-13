import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../button";
import {
  ActionBar,
  ActionBarActions,
  ActionBarClose,
  ActionBarSelection,
  ActionBarSeparator,
} from "./action-bar";

describe("ActionBar Primitive Component", () => {
  it("renders toolbar when open and hides cleanly when closed", () => {
    const { rerender } = render(
      <ActionBar open={false}>
        <ActionBarSelection count={3} />
      </ActionBar>,
    );

    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();

    rerender(
      <ActionBar open={true} aria-label="Selected items actions">
        <ActionBarSelection count={3} />
        <ActionBarSeparator />
        <ActionBarActions>
          <Button size="sm" variant="outline">
            Archive
          </Button>
          <Button size="sm" variant="destructive">
            Delete
          </Button>
        </ActionBarActions>
        <ActionBarClose />
      </ActionBar>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Selected items actions" });
    expect(toolbar).toBeInTheDocument();
    expect(screen.getByText("3 selected")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("closes on Escape key and ActionBarClose button click", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const ref = createRef<HTMLDivElement>();

    render(
      <ActionBar ref={ref} open onOpenChange={onOpenChange}>
        <ActionBarSelection>2 rows selected</ActionBarSelection>
        <ActionBarClose />
      </ActionBar>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    await user.click(screen.getByRole("button", { name: /clear selection/i }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("ignores Escape key events whose default was already prevented", () => {
    const onOpenChange = vi.fn();

    render(
      <ActionBar open onOpenChange={onOpenChange}>
        <ActionBarSelection count={1} />
      </ActionBar>,
    );

    const escapeEvent = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    escapeEvent.preventDefault();
    document.dispatchEvent(escapeEvent);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
