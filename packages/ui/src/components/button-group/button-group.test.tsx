import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../button";
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "./button-group";

describe("ButtonGroup Primitive Component", () => {
  it("renders a horizontal attached button group by default", () => {
    render(
      <ButtonGroup aria-label="View mode">
        <Button variant="outline">List</Button>
        <Button variant="outline">Grid</Button>
        <Button variant="outline">Board</Button>
      </ButtonGroup>,
    );

    const group = screen.getByRole("group", { name: "View mode" });
    expect(group).toHaveAttribute("data-slot", "button-group");
    expect(group).toHaveAttribute("data-orientation", "horizontal");
    expect(group).toHaveAttribute("data-attached", "true");
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("supports vertical orientation and detached mode", () => {
    render(
      <ButtonGroup orientation="vertical" attached={false} aria-label="Zoom controls">
        <Button variant="outline">Zoom In</Button>
        <Button variant="outline">Zoom Out</Button>
      </ButtonGroup>,
    );

    const group = screen.getByRole("group", { name: "Zoom controls" });
    expect(group).toHaveAttribute("data-orientation", "vertical");
    expect(group).toHaveAttribute("data-attached", "false");
    expect(group).toHaveClass("flex-col");
  });

  it("renders ButtonGroupSeparator perpendicular to group orientation and ButtonGroupText", () => {
    render(
      <ButtonGroup orientation="horizontal" aria-label="Split action">
        <ButtonGroupText>Branch</ButtonGroupText>
        <ButtonGroupSeparator data-testid="sep" />
        <Button variant="outline">main</Button>
      </ButtonGroup>,
    );

    expect(screen.getByText("Branch")).toHaveAttribute("data-slot", "button-group-text");
    expect(screen.getByTestId("sep")).toHaveAttribute("aria-orientation", "vertical");
  });

  it("forwards refs and preserves button click handlers", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLDivElement>();
    const onClick = vi.fn();

    render(
      <ButtonGroup ref={ref}>
        <Button onClick={onClick}>Primary</Button>
        <Button variant="outline">Secondary</Button>
      </ButtonGroup>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    await user.click(screen.getByRole("button", { name: "Primary" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
