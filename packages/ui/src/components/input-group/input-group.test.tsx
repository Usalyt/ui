import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "./input-group";

describe("InputGroup Primitive Component", () => {
  it("renders input with inline-start and inline-end addons", () => {
    render(
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Domain" placeholder="usalyt.dev" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );

    const group = screen.getByRole("group");
    expect(group).toHaveAttribute("data-slot", "input-group");
    expect(screen.getByText("https://")).toBeInTheDocument();
    expect(screen.getByText(".com")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Domain" })).toHaveAttribute(
      "placeholder",
      "usalyt.dev",
    );
  });

  it("supports block-start and block-end addons with textarea", () => {
    render(
      <InputGroup>
        <InputGroupAddon align="block-start" data-testid="block-start">
          <InputGroupText>Prompt</InputGroupText>
        </InputGroupAddon>
        <InputGroupTextarea aria-label="Message" placeholder="Write a message..." />
        <InputGroupAddon align="block-end" data-testid="block-end">
          <InputGroupButton>Send</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    expect(screen.getByTestId("block-start")).toHaveAttribute("data-align", "block-start");
    expect(screen.getByTestId("block-end")).toHaveAttribute("data-align", "block-end");
    expect(screen.getByRole("textbox", { name: "Message" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeInTheDocument();
  });

  it("focuses the inner input when clicking non-interactive addon space", async () => {
    const user = userEvent.setup();
    render(
      <InputGroup>
        <InputGroupAddon align="inline-start">
          <InputGroupText>@</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput aria-label="Username" />
      </InputGroup>,
    );

    await user.click(screen.getByText("@"));
    expect(screen.getByRole("textbox", { name: "Username" })).toHaveFocus();
  });

  it("does not hijack clicks on InputGroupButton inside an addon", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <InputGroup>
        <InputGroupInput aria-label="API Key" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onAction}>Copy</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>,
    );

    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("forwards refs and applies unified focus ring classes", () => {
    const groupRef = createRef<HTMLDivElement>();
    const inputRef = createRef<HTMLInputElement>();

    render(
      <InputGroup ref={groupRef} className="custom-group">
        <InputGroupInput ref={inputRef} aria-label="Search" />
      </InputGroup>,
    );

    expect(groupRef.current).toBeInstanceOf(HTMLDivElement);
    expect(groupRef.current).toHaveClass("custom-group");
    expect(groupRef.current?.className).toContain("has-[:focus-visible]:ring-2");
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
  });
});
