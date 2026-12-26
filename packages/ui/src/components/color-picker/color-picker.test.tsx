import React, { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  ColorPicker,
  ColorPickerContent,
  ColorPickerInput,
  ColorPickerSwatches,
  ColorPickerTrigger,
  DEFAULT_COLOR_SWATCHES,
} from "./color-picker";

describe("ColorPicker Primitive Component", () => {
  it("opens popover, selects a preset swatch, validates hex input, and copies hex value", async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const onValueChange = vi.fn();

    render(
      <ColorPicker defaultValue="#f2541b" onValueChange={onValueChange}>
        <ColorPickerTrigger />
        <ColorPickerContent>
          <ColorPickerSwatches />
          <ColorPickerInput />
        </ColorPickerContent>
      </ColorPicker>,
    );

    const trigger = screen.getByRole("button", { name: /color/i });
    expect(trigger).toHaveTextContent("#F2541B");

    await user.click(trigger);

    const targetSwatch = DEFAULT_COLOR_SWATCHES[2];
    const swatchButton = await screen.findByRole("button", {
      name: new RegExp(`select color ${targetSwatch}`, "i"),
    });
    await user.click(swatchButton);

    expect(onValueChange).toHaveBeenCalledWith(targetSwatch.toLowerCase());
    expect(trigger).toHaveTextContent(targetSwatch.toUpperCase());

    const hexInput = screen.getByRole("textbox", { name: /hex color/i });
    await user.clear(hexInput);
    await user.type(hexInput, "zzzzzz");
    expect(hexInput).toHaveAttribute("aria-invalid", "true");

    await user.clear(hexInput);
    await user.type(hexInput, "#2563eb");
    expect(hexInput).not.toHaveAttribute("aria-invalid", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("#2563eb");

    const copyBtn = screen.getByRole("button", { name: /copy to clipboard/i });
    await user.click(copyBtn);
    await waitFor(() => {
      expect(writeTextSpy).toHaveBeenCalledWith("#2563eb");
    });
  });

  it("supports controlled mode and forwards trigger ref", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();

    function ControlledPicker() {
      const [color, setColor] = React.useState("#1e8e3e");
      return (
        <ColorPicker value={color} onValueChange={setColor}>
          <ColorPickerTrigger ref={ref} />
          <ColorPickerContent>
            <ColorPickerSwatches swatches={["#1e8e3e", "#2563eb"]} />
          </ColorPickerContent>
        </ColorPicker>
      );
    }

    render(<ControlledPicker />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toHaveTextContent("#1E8E3E");

    await user.click(ref.current!);
    await user.click(await screen.findByRole("button", { name: /select color #2563eb/i }));
    expect(ref.current).toHaveTextContent("#2563EB");
  });

  it("disables trigger interaction when ColorPicker is disabled", async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker defaultValue="#f2541b" disabled>
        <ColorPickerTrigger />
        <ColorPickerContent>
          <ColorPickerSwatches />
        </ColorPickerContent>
      </ColorPicker>,
    );

    const trigger = screen.getByRole("button", { name: /selected color/i });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("group", { name: /preset colors/i })).not.toBeInTheDocument();
  });
});
