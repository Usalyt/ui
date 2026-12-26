import React, { createRef } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldValidity,
} from "./field";

describe("Field Primitive Component", () => {
  it("associates FieldLabel and FieldDescription with FieldControl", () => {
    render(
      <Field name="email">
        <FieldLabel>Email address</FieldLabel>
        <FieldControl type="email" placeholder="you@usalyt.dev" />
        <FieldDescription>We only send critical deployment alerts.</FieldDescription>
      </Field>,
    );

    const input = screen.getByLabelText("Email address");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("name", "email");
    expect(input).toHaveAccessibleDescription("We only send critical deployment alerts.");
  });

  it("validates on blur and renders FieldError when custom validation fails", async () => {
    const user = userEvent.setup();
    render(
      <Field
        name="workspace"
        validationMode="onBlur"
        validate={(value) =>
          String(value ?? "").length < 3 ? "Must be at least 3 characters" : null
        }
      >
        <FieldLabel>Workspace slug</FieldLabel>
        <FieldControl />
        <FieldError />
      </Field>,
    );

    const input = screen.getByLabelText("Workspace slug");
    await user.click(input);
    await user.type(input, "ab");
    await user.tab();

    await waitFor(() => {
      expect(screen.getByText("Must be at least 3 characters")).toBeInTheDocument();
    });
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("renders FieldError unconditionally when match={true}", () => {
    render(
      <Field invalid>
        <FieldLabel>API Key</FieldLabel>
        <FieldControl />
        <FieldError match>Invalid API key provided.</FieldError>
      </Field>,
    );

    expect(screen.getByText("Invalid API key provided.")).toBeInTheDocument();
  });

  it("exposes validity state through FieldValidity render prop", async () => {
    const user = userEvent.setup();
    render(
      <Field
        name="token"
        validationMode="onBlur"
        validate={(value) => (!value ? "Token is required" : null)}
      >
        <FieldLabel>Token</FieldLabel>
        <FieldControl />
        <FieldValidity>
          {(state) => (
            <span data-testid="validity-error">
              {state.validity.customError ? state.error : "ok"}
            </span>
          )}
        </FieldValidity>
      </Field>,
    );

    const input = screen.getByLabelText("Token");
    await user.click(input);
    await user.tab();

    await waitFor(() => {
      expect(screen.getByTestId("validity-error")).toHaveTextContent("Token is required");
    });

    await user.click(input);
    await user.type(input, "secret-token");
    await user.tab();

    await waitFor(() => {
      expect(screen.getByTestId("validity-error")).toHaveTextContent("ok");
    });
  });

  it("propagates disabled state from Field to FieldControl", () => {
    render(
      <Field disabled>
        <FieldLabel>Locked field</FieldLabel>
        <FieldControl />
      </Field>,
    );

    expect(screen.getByLabelText("Locked field")).toBeDisabled();
  });

  it("forwards refs and merges custom classNames", () => {
    const rootRef = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLElement>();
    const controlRef = createRef<HTMLElement>();
    const descRef = createRef<HTMLParagraphElement>();
    const errorRef = createRef<HTMLDivElement>();

    render(
      <Field ref={rootRef} className="custom-field" invalid>
        <FieldLabel ref={labelRef} className="custom-label">
          Name
        </FieldLabel>
        <FieldControl ref={controlRef} className="custom-control" />
        <FieldDescription ref={descRef} className="custom-desc">
          Helper
        </FieldDescription>
        <FieldError ref={errorRef} match className="custom-error">
          Required
        </FieldError>
      </Field>,
    );

    expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
    expect(rootRef.current).toHaveClass("custom-field");
    expect(labelRef.current).toHaveClass("custom-label");
    expect(controlRef.current).toBeInstanceOf(HTMLInputElement);
    expect(controlRef.current).toHaveClass("custom-control");
    expect(descRef.current).toBeInstanceOf(HTMLParagraphElement);
    expect(descRef.current).toHaveClass("custom-desc");
    expect(errorRef.current).toBeInstanceOf(HTMLDivElement);
    expect(errorRef.current).toHaveClass("custom-error");
  });

  it("supports function className callbacks across Field parts and uses coral-red-foreground for error contrast", () => {
    const rootRef = createRef<HTMLDivElement>();
    const labelRef = createRef<HTMLElement>();
    const controlRef = createRef<HTMLElement>();
    const descRef = createRef<HTMLParagraphElement>();
    const errorRef = createRef<HTMLDivElement>();

    render(
      <Field
        ref={rootRef}
        invalid
        className={(state) => (state.valid === false ? "fn-field-invalid" : "fn-field-valid")}
      >
        <FieldLabel
          ref={labelRef}
          className={(state) => (state.valid === false ? "fn-label-invalid" : "fn-label-valid")}
        >
          Email
        </FieldLabel>
        <FieldControl
          ref={controlRef}
          className={(state) => (state.valid === false ? "fn-control-invalid" : "fn-control-valid")}
        />
        <FieldDescription
          ref={descRef}
          className={(state) => (state.valid === false ? "fn-desc-invalid" : "fn-desc-valid")}
        >
          Helper text
        </FieldDescription>
        <FieldError
          ref={errorRef}
          match
          className={(state) => (state.valid === false ? "fn-error-invalid" : "fn-error-valid")}
        >
          Invalid email
        </FieldError>
      </Field>,
    );

    expect(rootRef.current).toHaveClass("fn-field-invalid");
    expect(labelRef.current).toHaveClass(
      "fn-label-invalid",
      "data-[invalid]:text-coral-red-foreground",
    );
    expect(labelRef.current?.className).not.toContain("text-destructive");
    expect(controlRef.current).toHaveClass("fn-control-invalid");
    expect(descRef.current).toHaveClass("fn-desc-invalid");
    expect(errorRef.current).toHaveClass("fn-error-invalid", "text-coral-red-foreground");
    expect(errorRef.current?.className).not.toContain("text-destructive");
  });
});
