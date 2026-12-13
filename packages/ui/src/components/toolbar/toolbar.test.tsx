import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
} from "./toolbar";

describe("Toolbar Primitive Component", () => {
  it("renders toolbar role and all subparts", () => {
    render(
      <Toolbar aria-label="Editor formatting">
        <ToolbarGroup aria-label="Text style">
          <ToolbarButton>Bold</ToolbarButton>
          <ToolbarButton>Italic</ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator />
        <ToolbarInput aria-label="Font size" defaultValue="14px" />
        <ToolbarLink href="#docs">Guide</ToolbarLink>
      </Toolbar>,
    );

    expect(screen.getByRole("toolbar", { name: "Editor formatting" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Bold" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Italic" })).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Font size" })).toHaveValue("14px");
    expect(screen.getByRole("link", { name: "Guide" })).toHaveAttribute("href", "#docs");
  });

  it("navigates across toolbar items with ArrowRight and ArrowLeft keys", async () => {
    const user = userEvent.setup();
    const onBoldClick = vi.fn();

    render(
      <Toolbar aria-label="Actions">
        <ToolbarButton onClick={onBoldClick}>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
        <ToolbarLink href="#help">Help</ToolbarLink>
      </Toolbar>,
    );

    const bold = screen.getByRole("button", { name: "Bold" });
    const italic = screen.getByRole("button", { name: "Italic" });
    const help = screen.getByRole("link", { name: "Help" });

    bold.focus();
    expect(bold).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(italic).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(help).toHaveFocus();

    await user.keyboard("{ArrowLeft}");
    expect(italic).toHaveFocus();

    await user.click(bold);
    expect(onBoldClick).toHaveBeenCalledTimes(1);
  });

  it("supports vertical orientation and disabled group propagation", () => {
    render(
      <Toolbar orientation="vertical" aria-label="Tools">
        <ToolbarGroup disabled>
          <ToolbarButton>Locked Tool</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Tools" });
    expect(toolbar).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByRole("button", { name: "Locked Tool" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("forwards refs and merges custom classNames", () => {
    const rootRef = createRef<HTMLDivElement>();
    const groupRef = createRef<HTMLDivElement>();
    const buttonRef = createRef<HTMLButtonElement>();
    const linkRef = createRef<HTMLAnchorElement>();
    const sepRef = createRef<HTMLDivElement>();
    const inputRef = createRef<HTMLInputElement>();

    render(
      <Toolbar ref={rootRef} className="custom-toolbar">
        <ToolbarGroup ref={groupRef} className="custom-group">
          <ToolbarButton ref={buttonRef} className="custom-btn">
            Action
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator ref={sepRef} className="custom-sep" />
        <ToolbarInput ref={inputRef} className="custom-input" aria-label="Search" />
        <ToolbarLink ref={linkRef} href="#x" className="custom-link">
          Docs
        </ToolbarLink>
      </Toolbar>,
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(rootRef.current).toHaveClass("custom-toolbar");
    expect(groupRef.current).toHaveClass("custom-group");
    expect(buttonRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(buttonRef.current).toHaveClass("custom-btn");
    expect(sepRef.current).toHaveClass("custom-sep");
    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    expect(inputRef.current).toHaveClass("custom-input");
    expect(linkRef.current).toBeInstanceOf(HTMLAnchorElement);
    expect(linkRef.current).toHaveClass("custom-link");
  });

  it("supports function className callbacks on all Toolbar parts", () => {
    const rootRef = createRef<HTMLDivElement>();
    const groupRef = createRef<HTMLDivElement>();
    const buttonRef = createRef<HTMLButtonElement>();
    const linkRef = createRef<HTMLAnchorElement>();
    const sepRef = createRef<HTMLDivElement>();
    const inputRef = createRef<HTMLInputElement>();

    render(
      <Toolbar
        ref={rootRef}
        orientation="vertical"
        className={(state) =>
          state.orientation === "vertical" ? "fn-toolbar-vert" : "fn-toolbar-horiz"
        }
      >
        <ToolbarGroup
          ref={groupRef}
          disabled
          className={(state) => (state.disabled ? "fn-group-disabled" : "fn-group-enabled")}
        >
          <ToolbarButton
            ref={buttonRef}
            className={(state) => (state.disabled ? "fn-btn-disabled" : "fn-btn-enabled")}
          >
            Action
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator ref={sepRef} className={(state) => `fn-sep-${state.orientation}`} />
        <ToolbarInput
          ref={inputRef}
          aria-label="Filter"
          className={(state) => (state.disabled ? "fn-input-disabled" : "fn-input-enabled")}
        />
        <ToolbarLink
          ref={linkRef}
          href="#guide"
          className={(state) => `fn-link-${state.orientation}`}
        >
          Guide
        </ToolbarLink>
      </Toolbar>,
    );

    expect(rootRef.current).toHaveClass("fn-toolbar-vert");
    expect(groupRef.current).toHaveClass("fn-group-disabled");
    expect(buttonRef.current).toHaveClass("fn-btn-disabled");
    expect(sepRef.current).toHaveClass("fn-sep-horizontal");
    expect(inputRef.current).toHaveClass("fn-input-enabled");
    expect(linkRef.current).toHaveClass("fn-link-vertical");
  });
});
