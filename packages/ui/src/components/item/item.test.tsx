import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "../button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "./item";

describe("Item Primitive Component", () => {
  it("renders an ItemGroup list with structured Item slots", () => {
    render(
      <ItemGroup aria-label="Integrations">
        <Item variant="outline">
          <ItemMedia variant="icon" data-testid="item-media">
            <span aria-hidden="true">GH</span>
          </ItemMedia>
          <ItemContent>
            <ItemTitle>GitHub Repository</ItemTitle>
            <ItemDescription>Sync pull requests and commit status checks.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              Configure
            </Button>
          </ItemActions>
          <ItemFooter>Connected 2 minutes ago</ItemFooter>
        </Item>
        <ItemSeparator data-testid="item-sep" />
        <Item variant="muted" size="sm">
          <ItemContent>
            <ItemTitle>Linear Workspace</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>,
    );

    const list = screen.getByRole("list", { name: "Integrations" });
    expect(list).toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveAttribute("data-variant", "outline");
    expect(items[1]).toHaveAttribute("data-variant", "muted");
    expect(items[1]).toHaveAttribute("data-size", "sm");
    expect(screen.getByTestId("item-media")).toHaveAttribute("data-variant", "icon");
    const separator = screen.getByTestId("item-sep");
    expect(separator).toBeInTheDocument();
    expect(separator).toHaveAttribute("role", "none");
    expect(separator).not.toHaveAttribute("aria-orientation");
    expect(screen.queryByRole("separator")).not.toBeInTheDocument();
    expect(screen.getByText("GitHub Repository")).toBeInTheDocument();
    expect(screen.getByText("Connected 2 minutes ago")).toBeInTheDocument();
  });

  it("wraps asChild interactive elements in listitem inside ItemGroup without clobbering link role", () => {
    render(
      <ItemGroup aria-label="Quick links">
        <Item asChild variant="outline">
          <a href="#x">Link</a>
        </Item>
      </ItemGroup>,
    );

    const listitem = screen.getByRole("listitem");
    const link = screen.getByRole("link", { name: "Link" });
    expect(listitem).toContainElement(link);
    expect(link).toHaveAttribute("href", "#x");
    expect(link).toHaveAttribute("data-slot", "item");
  });

  it("preserves explicit child role on standalone asChild items when Item role is omitted", () => {
    render(
      <Item asChild>
        <a href="#menu" role="menuitem">
          Menu Action
        </a>
      </Item>,
    );

    expect(screen.getByRole("menuitem", { name: "Menu Action" })).toHaveAttribute("href", "#menu");
  });

  it("supports standalone rendering without orphaned listitem role and asChild links", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <>
        <Item ref={ref} data-testid="standalone-item">
          <ItemContent>
            <ItemTitle>Standalone Row</ItemTitle>
          </ItemContent>
        </Item>
        <Item asChild variant="outline">
          <a href="#settings">
            <ItemContent>
              <ItemTitle>Link Item</ItemTitle>
            </ItemContent>
          </a>
        </Item>
      </>,
    );

    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByTestId("standalone-item")).not.toHaveAttribute("role", "listitem");
    const link = screen.getByRole("link", { name: "Link Item" });
    expect(link).toHaveAttribute("href", "#settings");
    expect(link).toHaveAttribute("data-slot", "item");
  });
});
