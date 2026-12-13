import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "./input-otp";

describe("InputOTP Primitive Component", () => {
  it("renders group of 6 OTP slots with separator", () => {
    render(
      <InputOTP maxLength={6}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>,
    );

    const input = screen.getByRole("textbox");
    expect(input).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("handles typing value into OTP slots", async () => {
    const user = userEvent.setup();
    render(
      <InputOTP maxLength={4}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>,
    );

    const input = screen.getByRole("textbox");
    await user.type(input, "1234");
    expect(input).toHaveValue("1234");
  });

  it("renders a blinking fake caret with animate-caret-blink when an empty slot is focused", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <InputOTP maxLength={4}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
          <InputOTPSlot index={3} />
        </InputOTPGroup>
      </InputOTP>,
    );

    const input = screen.getByRole("textbox");
    await user.click(input);

    const caret = container.querySelector('[data-slot="input-otp-caret"]');
    expect(caret).not.toBeNull();
    expect(caret).toHaveClass("animate-caret-blink");
    expect(caret).toHaveClass("bg-foreground");

    await user.type(input, "9");
    expect(screen.getByText("9")).toBeInTheDocument();
  });
});
