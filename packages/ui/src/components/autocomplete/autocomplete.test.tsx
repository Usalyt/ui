import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  AutocompletePortal,
  AutocompletePositioner,
  AutocompleteSeparator,
  AutocompleteTrigger,
} from "./autocomplete";

const frameworks = ["React", "Vue", "Svelte", "Solid"];

describe("Autocomplete Primitive Component", () => {
  it("opens on input typing, filters suggestions, and selects an item on click", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Autocomplete items={frameworks} onValueChange={onValueChange}>
        <div className="relative flex items-center">
          <AutocompleteInput placeholder="Search framework..." />
          <AutocompleteClear aria-label="Clear input" />
          <AutocompleteTrigger aria-label="Open suggestions" />
        </div>
        <AutocompletePortal>
          <AutocompletePositioner>
            <AutocompletePopup>
              <AutocompleteEmpty>No frameworks found.</AutocompleteEmpty>
              <AutocompleteList>
                {(item: string) => (
                  <AutocompleteItem key={item} value={item}>
                    {item}
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>,
    );

    const input = screen.getByPlaceholderText("Search framework...");
    await user.type(input, "sv");

    expect(await screen.findByRole("option", { name: "Svelte" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "React" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("option", { name: "Svelte" }));
    expect(input).toHaveValue("Svelte");
    expect(onValueChange).toHaveBeenCalledWith("Svelte", expect.anything());
  });

  it("shows empty message when query has no matches and clears via AutocompleteClear", async () => {
    const user = userEvent.setup();

    render(
      <Autocomplete items={frameworks}>
        <AutocompleteInput placeholder="Search..." />
        <AutocompleteClear aria-label="Clear" />
        <AutocompletePortal>
          <AutocompletePositioner>
            <AutocompletePopup>
              <AutocompleteEmpty>Nothing matches.</AutocompleteEmpty>
              <AutocompleteList>
                {(item: string) => (
                  <AutocompleteItem key={item} value={item}>
                    {item}
                  </AutocompleteItem>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>,
    );

    const input = screen.getByPlaceholderText("Search...");
    await user.type(input, "zzzz");

    expect(await screen.findByText("Nothing matches.")).toBeInTheDocument();

    const clearBtn = screen.getByLabelText("Clear");
    await user.click(clearBtn);
    expect(input).toHaveValue("");
  });

  it("renders grouped suggestions with separator and modern data-starting-style transitions", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const popupRef = createRef<HTMLDivElement>();

    const groups = [
      { value: "Core", items: ["Button", "Input"] },
      { value: "Overlay", items: ["Dialog", "Popover"] },
    ];

    render(
      <Autocomplete items={groups} openOnInputClick>
        <AutocompleteInput ref={inputRef} placeholder="Find primitive..." />
        <AutocompletePortal>
          <AutocompletePositioner>
            <AutocompletePopup ref={popupRef}>
              <AutocompleteList>
                {(group: { value: string; items: string[] }, idx: number) => (
                  <React.Fragment key={group.value}>
                    {idx > 0 && <AutocompleteSeparator />}
                    <AutocompleteGroup items={group.items}>
                      <AutocompleteGroupLabel>{group.value}</AutocompleteGroupLabel>
                      {group.items.map((item) => (
                        <AutocompleteItem key={item} value={item}>
                          {item}
                        </AutocompleteItem>
                      ))}
                    </AutocompleteGroup>
                  </React.Fragment>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>,
    );

    expect(inputRef.current).toBeInstanceOf(HTMLInputElement);
    await user.click(inputRef.current!);

    expect(await screen.findByText("Core")).toBeInTheDocument();
    expect(screen.getByText("Overlay")).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();

    expect(popupRef.current).toBeInstanceOf(HTMLDivElement);
    expect(popupRef.current?.className).toContain("data-starting-style:opacity-0");
    expect(popupRef.current?.className).toContain("data-ending-style:opacity-0");
    expect(popupRef.current?.className).toContain("motion-reduce:transition-none");
  });

  it("provides default accessible names for icon-only trigger and clear buttons", () => {
    const { rerender } = render(
      <Autocomplete items={frameworks} defaultValue="React">
        <AutocompleteInput placeholder="Choose..." />
        <AutocompleteClear />
        <AutocompleteTrigger />
      </Autocomplete>,
    );

    expect(screen.getByRole("button", { name: "Toggle suggestions" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear input" })).toBeInTheDocument();

    rerender(
      <Autocomplete items={frameworks} defaultValue="React">
        <AutocompleteInput placeholder="Choose..." />
        <AutocompleteClear>Reset</AutocompleteClear>
        <AutocompleteTrigger>Browse</AutocompleteTrigger>
      </Autocomplete>,
    );

    expect(screen.getByRole("button", { name: "Browse" })).not.toHaveAttribute("aria-label");
    expect(screen.getByRole("button", { name: "Reset" })).not.toHaveAttribute("aria-label");
  });

  it("supports function className callbacks across Autocomplete parts", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const triggerRef = createRef<HTMLButtonElement>();
    const clearRef = createRef<HTMLButtonElement>();
    const positionerRef = createRef<HTMLDivElement>();
    const popupRef = createRef<HTMLDivElement>();
    const listRef = createRef<HTMLDivElement>();
    const itemRef = createRef<HTMLDivElement>();
    const emptyRef = createRef<HTMLDivElement>();
    const groupRef = createRef<HTMLDivElement>();
    const groupLabelRef = createRef<HTMLDivElement>();
    const separatorRef = createRef<HTMLDivElement>();

    const groups = [
      { value: "Core", items: ["React"] },
      { value: "Extra", items: ["React Native"] },
    ];

    render(
      <Autocomplete items={groups} defaultValue="React" openOnInputClick>
        <AutocompleteInput
          ref={inputRef}
          placeholder="Search..."
          className={(state) => (state.open ? "fn-input-open" : "fn-input-closed")}
        />
        <AutocompleteClear
          ref={clearRef}
          className={(state) => (state.disabled ? "fn-clear-disabled" : "fn-clear-enabled")}
        />
        <AutocompleteTrigger
          ref={triggerRef}
          className={(state) => (state.open ? "fn-trigger-open" : "fn-trigger-closed")}
        />
        <AutocompletePortal>
          <AutocompletePositioner
            ref={positionerRef}
            className={(state) => (state.open ? "fn-pos-open" : "fn-pos-closed")}
          >
            <AutocompletePopup
              ref={popupRef}
              className={(state) => (state.open ? "fn-popup-open" : "fn-popup-closed")}
            >
              <AutocompleteEmpty ref={emptyRef} className={() => "fn-empty-active"}>
                None
              </AutocompleteEmpty>
              <AutocompleteList
                ref={listRef}
                className={(state) => (state.empty ? "fn-list-empty" : "fn-list-filled")}
              >
                {(group: { value: string; items: string[] }, idx: number) => (
                  <React.Fragment key={group.value}>
                    {idx > 0 && (
                      <AutocompleteSeparator
                        ref={separatorRef}
                        className={() => "fn-separator-active"}
                      />
                    )}
                    <AutocompleteGroup
                      ref={idx === 0 ? groupRef : undefined}
                      items={group.items}
                      className={() => "fn-group-active"}
                    >
                      <AutocompleteGroupLabel
                        ref={idx === 0 ? groupLabelRef : undefined}
                        className={() => "fn-group-label-active"}
                      >
                        {group.value}
                      </AutocompleteGroupLabel>
                      {group.items.map((item) => (
                        <AutocompleteItem
                          key={item}
                          ref={item === "React" ? itemRef : undefined}
                          value={item}
                          className={(state) =>
                            state.highlighted ? "fn-item-hi" : "fn-item-normal"
                          }
                        >
                          {item}
                        </AutocompleteItem>
                      ))}
                    </AutocompleteGroup>
                  </React.Fragment>
                )}
              </AutocompleteList>
            </AutocompletePopup>
          </AutocompletePositioner>
        </AutocompletePortal>
      </Autocomplete>,
    );

    expect(inputRef.current).toHaveClass("fn-input-closed");
    expect(clearRef.current).toHaveClass("fn-clear-enabled");
    expect(triggerRef.current).toHaveClass("fn-trigger-closed");

    await user.click(triggerRef.current!);

    expect(await screen.findByText("Core")).toBeInTheDocument();
    expect(inputRef.current).toHaveClass("fn-input-open");
    expect(triggerRef.current).toHaveClass("fn-trigger-open");
    expect(positionerRef.current).toHaveClass("fn-pos-open", "z-50");
    expect(popupRef.current).toHaveClass("fn-popup-open");
    expect(listRef.current).toHaveClass("fn-list-filled");
    expect(emptyRef.current).toHaveClass("fn-empty-active");
    expect(groupRef.current).toHaveClass("fn-group-active");
    expect(groupLabelRef.current).toHaveClass("fn-group-label-active");
    expect(separatorRef.current).toHaveClass("fn-separator-active");
    expect(itemRef.current).toHaveClass("fn-item-normal");
  });
});
