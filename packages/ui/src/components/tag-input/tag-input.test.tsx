import React, { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TagInput } from "./tag-input";

describe("TagInput Primitive Component", () => {
  it("adds tags via Enter and comma, deduplicates, and removes via Backspace and button", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <TagInput
        defaultValue={["react"]}
        onValueChange={onValueChange}
        aria-label="Project tags"
        placeholder="Add tag..."
      />,
    );

    const input = screen.getByRole("textbox", { name: "Project tags" });
    expect(screen.getByText("react")).toBeInTheDocument();

    // Add via Enter
    await user.type(input, "tailwind{Enter}");
    expect(screen.getByText("tailwind")).toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "tailwind"]);

    // Deduplicate existing tag
    await user.type(input, "react{Enter}");
    expect(screen.getAllByText("react")).toHaveLength(1);

    // Add via comma
    await user.type(input, "design-system,");
    expect(screen.getByText("design-system")).toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "tailwind", "design-system"]);

    // Remove last tag via Backspace on empty input
    await user.keyboard("{Backspace}");
    expect(screen.queryByText("design-system")).not.toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(["react", "tailwind"]);

    // Remove specific tag via accessible remove button
    await user.click(screen.getByRole("button", { name: "Remove react" }));
    expect(screen.queryByText("react")).not.toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(["tailwind"]);
  });

  it("enforces maxTags and supports controlled state and ref forwarding", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLInputElement>();

    function ControlledTags() {
      const [tags, setTags] = React.useState(["alpha", "beta"]);
      return (
        <TagInput
          ref={ref}
          value={tags}
          onValueChange={setTags}
          maxTags={2}
          aria-label="Limited tags"
        />
      );
    }

    render(<ControlledTags />);
    const input = screen.getByRole("textbox", { name: "Limited tags" });
    expect(ref.current).toBe(input);

    await user.type(input, "gamma{Enter}");
    expect(screen.queryByText("gamma")).not.toBeInTheDocument();

    // Removing one tag allows adding again
    await user.click(screen.getByRole("button", { name: "Remove beta" }));
    await user.clear(input);
    await user.type(input, "gamma{Enter}");
    expect(screen.getByText("gamma")).toBeInTheDocument();
  });
});
